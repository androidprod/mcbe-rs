//! Shared Microsoft device-code sign-in, without terminal output or storage.
//!
//! The application owns credential persistence, including checkpointing after
//! service calls that may refresh credentials even when a later request fails.

use crate::PROTOCOL_VERSION;
use anyhow::{Context, Result};
use bedrock_services::{
    minecraft::{Config as MinecraftConfig, Minecraft},
    oauth::{Credentials, DeviceAuthorization, MicrosoftAuth, Poll},
    xbox::{Checkpoint, Config as OAuthConfig},
};
use std::fmt;
use std::time::{Duration, SystemTime};
use uuid::Uuid;

/// Owned instructions intended only for the user who is signing in.
///
/// The user code is deliberately redacted from `Debug`. Do not log, persist or
/// share it. This value contains no device grant or account tokens.
#[derive(Clone)]
pub struct DeviceCodePrompt {
    verification_uri: String,
    user_code: String,
}

impl DeviceCodePrompt {
    /// HTTPS verification page supplied and validated by the authentication service.
    pub fn verification_uri(&self) -> &str {
        &self.verification_uri
    }

    /// Short code for explicit display to the signing-in user, not for logging.
    pub fn user_code(&self) -> &str {
        &self.user_code
    }
}

impl fmt::Debug for DeviceCodePrompt {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("DeviceCodePrompt")
            .field("verification_uri", &self.verification_uri)
            .field("user_code", &"[REDACTED]")
            .finish()
    }
}

/// Sign in and create a Minecraft service owner with a fresh device ID.
///
/// `on_prompt` is called once after obtaining the device grant. It should display
/// the instructions or enqueue them for a UI, without blocking the runtime.
/// Returning an error aborts before polling. No credentials are saved here.
///
/// Poll timing, slow-down responses and grant expiry are managed by
/// bedrock-services; this function sleeps until each permitted poll time.
/// Dropping this future abandons the sign-in attempt. Run on a Tokio runtime,
/// not on a GUI's render thread.
///
/// # Errors
///
/// Returns prompt-delivery, OAuth, account creation or Minecraft configuration
/// errors, preserving their sources. The caller must not log the prompt code.
pub async fn sign_in(
    game_version: &str,
    on_prompt: impl FnOnce(DeviceCodePrompt) -> Result<()>,
) -> Result<(Minecraft, Uuid)> {
    let mut microsoft = MicrosoftAuth::new(OAuthConfig::default())?;
    let attempt = microsoft
        .start(SystemTime::now())
        .await
        .context("starting Microsoft device-code sign-in")?;
    let mut flow = MicrosoftDeviceCode { microsoft, attempt };
    let credentials = authorize(&mut flow, on_prompt).await?;
    let account = flow.microsoft.into_account(credentials)?;
    let device_id = Uuid::new_v4();
    let config = MinecraftConfig::desktop(game_version, PROTOCOL_VERSION, device_id);
    Ok((Minecraft::new(account, config)?, device_id))
}

/// Restore the same service configuration used by [`sign_in`] from a checkpoint.
///
/// This performs no network requests. The storage owner must ensure that this
/// checkpoint is the latest revision, is protected from other users, and is
/// paired with its saved device ID. Refreshing happens on subsequent service use.
///
/// # Errors
///
/// Returns checkpoint, account-policy or Minecraft configuration errors.
pub fn restore_account(
    game_version: &str,
    device_id: Uuid,
    checkpoint: Checkpoint,
) -> Result<Minecraft> {
    let account = MicrosoftAuth::new(OAuthConfig::default())?
        .restore_account(checkpoint)
        .context("restoring Microsoft account")?;
    let config = MinecraftConfig::desktop(game_version, PROTOCOL_VERSION, device_id);
    Ok(Minecraft::new(account, config)?)
}

// Small injectable boundary for testing the polling orchestration without
// contacting Microsoft or constructing real credentials.
trait DeviceCodeFlow {
    type Credentials;

    fn prompt(&self) -> DeviceCodePrompt;
    fn next_poll(&self) -> SystemTime;
    async fn poll(&mut self, now: SystemTime) -> Result<Authorization<Self::Credentials>>;
}

enum Authorization<T> {
    Pending,
    Authorized(T),
}

struct MicrosoftDeviceCode {
    microsoft: MicrosoftAuth,
    attempt: DeviceAuthorization,
}

impl DeviceCodeFlow for MicrosoftDeviceCode {
    type Credentials = Credentials;

    fn prompt(&self) -> DeviceCodePrompt {
        DeviceCodePrompt {
            verification_uri: self.attempt.verification_uri().to_string(),
            user_code: self.attempt.user_code().to_owned(),
        }
    }

    fn next_poll(&self) -> SystemTime {
        self.attempt.next_poll()
    }

    async fn poll(&mut self, now: SystemTime) -> Result<Authorization<Credentials>> {
        match self.microsoft.poll(&mut self.attempt, now).await? {
            Poll::Pending => Ok(Authorization::Pending),
            Poll::Authorized(credentials) => Ok(Authorization::Authorized(credentials)),
        }
    }
}

fn poll_delay(next_poll: SystemTime, now: SystemTime) -> Duration {
    next_poll.duration_since(now).unwrap_or_default()
}

async fn authorize<F: DeviceCodeFlow>(
    flow: &mut F,
    on_prompt: impl FnOnce(DeviceCodePrompt) -> Result<()>,
) -> Result<F::Credentials> {
    on_prompt(flow.prompt()).context("delivering Microsoft device-code prompt")?;
    loop {
        tokio::time::sleep(poll_delay(flow.next_poll(), SystemTime::now())).await;
        match flow.poll(SystemTime::now()).await? {
            Authorization::Pending => {}
            Authorization::Authorized(credentials) => return Ok(credentials),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    fn prompt() -> DeviceCodePrompt {
        DeviceCodePrompt {
            verification_uri: "https://example.com/device".into(),
            user_code: "TEST-ONLY-CODE".into(),
        }
    }

    struct FakeFlow {
        responses: VecDeque<Result<Authorization<&'static str>>>,
        polls: usize,
    }

    impl DeviceCodeFlow for FakeFlow {
        type Credentials = &'static str;

        fn prompt(&self) -> DeviceCodePrompt {
            prompt()
        }

        fn next_poll(&self) -> SystemTime {
            SystemTime::UNIX_EPOCH
        }

        async fn poll(&mut self, _now: SystemTime) -> Result<Authorization<Self::Credentials>> {
            self.polls += 1;
            self.responses.pop_front().expect("unexpected poll")
        }
    }

    #[test]
    fn prompt_debug_redacts_the_display_code() {
        let prompt = prompt();
        assert_eq!(prompt.user_code(), "TEST-ONLY-CODE");
        assert_eq!(prompt.verification_uri(), "https://example.com/device");
        let debug = format!("{prompt:?}");
        assert!(!debug.contains(prompt.user_code()));
        assert!(debug.contains("[REDACTED]"));
    }

    #[test]
    fn polling_delay_respects_future_and_overdue_deadlines() {
        let now = SystemTime::UNIX_EPOCH + Duration::from_secs(100);
        assert_eq!(
            poll_delay(now + Duration::from_secs(5), now),
            Duration::from_secs(5)
        );
        assert_eq!(poll_delay(now, now), Duration::ZERO);
        assert_eq!(
            poll_delay(now - Duration::from_secs(5), now),
            Duration::ZERO
        );
    }

    #[tokio::test]
    async fn prompts_once_and_polls_until_authorized() {
        let mut flow = FakeFlow {
            responses: VecDeque::from([
                Ok(Authorization::Pending),
                Ok(Authorization::Pending),
                Ok(Authorization::Authorized("test credentials")),
            ]),
            polls: 0,
        };
        let mut prompts = 0;
        let credentials = authorize(&mut flow, |prompt| {
            prompts += 1;
            assert_eq!(prompt.user_code(), "TEST-ONLY-CODE");
            Ok(())
        })
        .await
        .unwrap();
        assert_eq!(prompts, 1);
        assert_eq!(flow.polls, 3);
        assert_eq!(credentials, "test credentials");
    }

    #[tokio::test]
    async fn failed_prompt_delivery_never_polls() {
        let mut flow = FakeFlow {
            responses: VecDeque::new(),
            polls: 0,
        };
        let error = authorize(&mut flow, |_| anyhow::bail!("UI closed"))
            .await
            .unwrap_err();
        assert_eq!(flow.polls, 0);
        assert!(format!("{error:#}").contains("UI closed"));
    }

    #[tokio::test]
    async fn authorization_failure_preserves_the_source_and_stops_polling() {
        let mut flow = FakeFlow {
            responses: VecDeque::from([
                Ok(Authorization::Pending),
                Err(bedrock_services::Error::DeviceCodeExpired.into()),
                Ok(Authorization::Authorized("must not be reached")),
            ]),
            polls: 0,
        };
        let error = authorize(&mut flow, |_| Ok(())).await.unwrap_err();
        assert_eq!(flow.polls, 2);
        assert!(matches!(
            error.downcast_ref::<bedrock_services::Error>(),
            Some(bedrock_services::Error::DeviceCodeExpired)
        ));
    }

    #[tokio::test]
    async fn dropping_sign_in_while_waiting_does_not_start_a_poll() {
        struct WaitingFlow;
        impl DeviceCodeFlow for WaitingFlow {
            type Credentials = ();

            fn prompt(&self) -> DeviceCodePrompt {
                prompt()
            }

            fn next_poll(&self) -> SystemTime {
                SystemTime::now() + Duration::from_secs(60)
            }

            async fn poll(&mut self, _now: SystemTime) -> Result<Authorization<()>> {
                panic!("cancelled sign-in must not poll")
            }
        }

        let mut flow = WaitingFlow;
        let mut prompts = 0;
        let mut attempt = Box::pin(authorize(&mut flow, |_| {
            prompts += 1;
            Ok(())
        }));
        tokio::select! {
            biased;
            _ = &mut attempt => panic!("sign-in should still be waiting"),
            _ = tokio::task::yield_now() => {}
        }
        drop(attempt);
        assert_eq!(prompts, 1);
    }

    #[test]
    fn owned_prompt_can_be_sent_to_a_ui_thread() {
        fn assert_send_sync<T: Send + Sync>() {}
        assert_send_sync::<DeviceCodePrompt>();
    }
}
