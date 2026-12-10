//! Xbox Live title presence heartbeat for keeping the cached account shown as Online
//! while `mcbe-rs-api` is running.

use anyhow::{Context, Result};
use bedrock_services::xbox::presence::{Placement, State, TitleUpdate};
use std::time::Duration;
use tokio::sync::watch;
use tokio::task::JoinHandle;

use crate::GAME_VERSION;
use crate::storage::{load_account, open_default_store, save_account};

const DEFAULT_HEARTBEAT: Duration = Duration::from_secs(240);
const MIN_HEARTBEAT: Duration = Duration::from_secs(60);
const MAX_HEARTBEAT: Duration = Duration::from_secs(300);
const RETRY_AFTER_ERROR: Duration = Duration::from_secs(30);

/// Clamp the server-supplied heartbeat interval into a safe periodic range.
pub fn next_heartbeat_delay(server_hint: Option<Duration>) -> Duration {
    server_hint
        .unwrap_or(DEFAULT_HEARTBEAT)
        .clamp(MIN_HEARTBEAT, MAX_HEARTBEAT)
}

/// Perform one Xbox Live title presence update (`active = true`) or removal (`active = false`)
/// using the cached local account, persisting any rotated refresh credentials.
pub async fn update_online_presence(active: bool) -> Result<Option<Duration>> {
    let mut store = open_default_store().context("opening account cache for Xbox Live presence")?;
    let Some((mut services, device_id)) =
        load_account(store.as_mut(), GAME_VERSION).context("loading cached account for presence")?
    else {
        return Ok(None);
    };

    let outcome = if active {
        let update = TitleUpdate::new(State::Active).with_placement(Placement::Full);
        services
            .title_presence()
            .update(&update)
            .await
            .map(|res| res.heartbeat_after)
            .context("publishing Xbox Live active presence")
    } else {
        services
            .title_presence()
            .remove()
            .await
            .map(|()| None)
            .context("removing Xbox Live active presence")
    };

    let _ = save_account(store.as_mut(), &services, device_id);
    outcome
}

/// Background handle that keeps the Xbox Live account shown as Online until [`Self::shutdown`].
pub struct OnlinePresenceHandle {
    stop_tx: watch::Sender<bool>,
    task: JoinHandle<()>,
}

impl OnlinePresenceHandle {
    /// Start the periodic Xbox Live online presence heartbeat task.
    pub fn start() -> Self {
        let (stop_tx, mut stop_rx) = watch::channel(false);
        let task = tokio::spawn(async move {
            let mut announced = false;
            loop {
                if *stop_rx.borrow() {
                    break;
                }
                let wait = match tokio::time::timeout(
                    Duration::from_secs(15),
                    update_online_presence(true),
                )
                .await
                {
                    Ok(Ok(hint)) => {
                        let delay = next_heartbeat_delay(hint);
                        if !announced {
                            eprintln!(
                                "Xbox Live presence: Online (heartbeat every {}s)",
                                delay.as_secs()
                            );
                            announced = true;
                        }
                        delay
                    }
                    Ok(Err(err)) => {
                        if !announced {
                            eprintln!("Xbox Live presence warning: {err:#}");
                            announced = true;
                        }
                        RETRY_AFTER_ERROR
                    }
                    Err(_) => RETRY_AFTER_ERROR,
                };

                tokio::select! {
                    _ = tokio::time::sleep(wait) => {}
                    _ = stop_rx.changed() => {
                        if *stop_rx.borrow() {
                            break;
                        }
                    }
                }
            }
        });
        Self { stop_tx, task }
    }

    /// Stop the heartbeat task and remove active Xbox Live presence (best-effort, bounded timeout).
    pub async fn shutdown(self) {
        let _ = self.stop_tx.send(true);
        let _ = tokio::time::timeout(Duration::from_secs(2), self.task).await;
        let _ = tokio::time::timeout(Duration::from_secs(3), update_online_presence(false)).await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn heartbeat_delay_uses_default_and_clamps_bounds() {
        assert_eq!(next_heartbeat_delay(None), Duration::from_secs(240));
        assert_eq!(
            next_heartbeat_delay(Some(Duration::from_secs(5))),
            Duration::from_secs(60)
        );
        assert_eq!(
            next_heartbeat_delay(Some(Duration::from_secs(180))),
            Duration::from_secs(180)
        );
        assert_eq!(
            next_heartbeat_delay(Some(Duration::from_secs(900))),
            Duration::from_secs(300)
        );
    }
}
