//! System 0 safety controller — highest priority gate for all Minecraft actions.

use crate::config::{AgentMode, System0Settings};
use crate::minecraft::action::{ActionResult, ActionType, AgentAction, VerifiedAction};
use crate::minecraft::{ConnectionState, ConnectionStatus, Observation};
use crate::system0::state::{SafetyReport, SafetyState};
use crate::system0::watchdog::StagnationWatchdog;
use serde_json::Value;

/// Thresholds for survival vitals monitoring.
const EMERGENCY_HEALTH: f32 = 4.0;
const RETREAT_HEALTH: f32 = 8.0;
const RECOVERY_HEALTH: f32 = 12.0;
const CAUTION_HEALTH: f32 = 16.0;
const RECOVERY_HUNGER: f32 = 6.0;
const CAUTION_HUNGER: f32 = 10.0;
const HOSTILE_PROXIMITY_BLOCKS: f32 = 6.0;

/// Context snapshot passed into System 0 verification methods.
#[derive(Clone, Copy, Debug)]
pub struct SafetyContext<'a> {
    pub obs: Option<&'a Observation>,
    pub conn: &'a ConnectionStatus,
    pub now_ms: u64,
    pub max_obs_age_ms: u64,
}

/// System 0 safety guard. All actions must pass through [`Self::verify_action`]
/// to obtain a [`VerifiedAction`] token before [`crate::minecraft::ActionExecutor`] will run them.
#[derive(Clone, Debug)]
pub struct System0Guard {
    settings: System0Settings,
    mode: AgentMode,
    state: SafetyState,
    last_reason: String,
    emergency_latched: bool,
    paused: bool,
    watchdog: StagnationWatchdog,
}

impl System0Guard {
    pub fn new(settings: System0Settings, mode: AgentMode) -> Self {
        Self {
            settings,
            mode,
            state: SafetyState::Caution,
            last_reason: "awaiting initial observation".to_owned(),
            emergency_latched: false,
            paused: false,
            watchdog: StagnationWatchdog::default(),
        }
    }

    pub fn state(&self) -> SafetyState {
        self.state
    }

    pub fn watchdog(&self) -> &StagnationWatchdog {
        &self.watchdog
    }

    pub fn watchdog_mut(&mut self) -> &mut StagnationWatchdog {
        &mut self.watchdog
    }

    pub fn pause(&mut self) {
        self.paused = true;
        self.state = SafetyState::Paused;
        self.last_reason = "paused by operator".to_owned();
    }

    pub fn resume(&mut self) {
        self.paused = false;
        if !self.emergency_latched {
            self.state = SafetyState::Caution;
            self.last_reason = "resumed; awaiting safety re-evaluation".to_owned();
        }
    }

    pub fn trigger_emergency(&mut self, reason: impl Into<String>) {
        self.emergency_latched = true;
        self.state = SafetyState::Emergency;
        self.last_reason = reason.into();
    }

    pub fn clear_emergency(&mut self) {
        self.emergency_latched = false;
        self.state = if self.paused {
            SafetyState::Paused
        } else {
            SafetyState::Caution
        };
        self.last_reason = "emergency cleared; awaiting fresh observation".to_owned();
    }

    /// Re-evaluate safety state from the latest observation and connection status.
    pub fn evaluate(
        &mut self,
        obs: Option<&Observation>,
        conn: &ConnectionStatus,
        now_ms: u64,
        max_obs_age_ms: u64,
    ) -> SafetyReport {
        if self.emergency_latched {
            self.state = SafetyState::Emergency;
            return self.report(conn);
        }
        if self.paused {
            self.state = SafetyState::Paused;
            return self.report(conn);
        }

        if conn.state != ConnectionState::Connected {
            self.state = if self.settings.stop_on_disconnect {
                SafetyState::Emergency
            } else {
                SafetyState::Caution
            };
            self.last_reason = format!("adapter not connected (state={:?})", conn.state);
            return self.report(conn);
        }

        let Some(obs) = obs else {
            self.state = SafetyState::Caution;
            self.last_reason = "no observation received yet".to_owned();
            return self.report(conn);
        };

        if !obs.world.connected {
            self.state = if self.settings.stop_on_disconnect {
                SafetyState::Emergency
            } else {
                SafetyState::Caution
            };
            self.last_reason = "Minecraft session is disconnected".to_owned();
            return self.report(conn);
        }

        if conn.needs_reobservation || obs.ensure_fresh(now_ms, max_obs_age_ms, conn.epoch).is_err()
        {
            self.state = SafetyState::Caution;
            self.last_reason = "observation is stale or re-observation is required".to_owned();
            return self.report(conn);
        }

        self.watchdog.observe(obs);

        if let Some(player) = &obs.player {
            if player.respawning == Some(true) {
                self.state = SafetyState::Emergency;
                self.last_reason = "player is respawning".to_owned();
                return self.report(conn);
            }
            if let Some(vitals) = &player.vitals {
                if let Some(hp) = vitals.health {
                    if hp <= EMERGENCY_HEALTH {
                        self.state = SafetyState::Emergency;
                        self.last_reason = format!("critical health ({hp:.1})");
                        return self.report(conn);
                    }
                    if hp <= RETREAT_HEALTH {
                        self.state = SafetyState::Retreat;
                        self.last_reason = format!("low health ({hp:.1}); retreat/halt required");
                        return self.report(conn);
                    }
                    if hp <= RECOVERY_HEALTH {
                        self.state = SafetyState::Recovery;
                        self.last_reason = format!("reduced health ({hp:.1}); recovery mode");
                        return self.report(conn);
                    }
                    if hp <= CAUTION_HEALTH {
                        self.state = SafetyState::Caution;
                        self.last_reason = format!("moderate health ({hp:.1}); caution mode");
                        return self.report(conn);
                    }
                }
                if let Some(hunger) = vitals.hunger {
                    if hunger <= RECOVERY_HUNGER {
                        self.state = SafetyState::Recovery;
                        self.last_reason = format!("low hunger ({hunger:.1}); recovery mode");
                        return self.report(conn);
                    }
                    if hunger <= CAUTION_HUNGER {
                        self.state = SafetyState::Caution;
                        self.last_reason = format!("reduced hunger ({hunger:.1}); caution mode");
                        return self.report(conn);
                    }
                }
            }
        }

        if has_nearby_hostile(obs, HOSTILE_PROXIMITY_BLOCKS) {
            self.state = SafetyState::Caution;
            self.last_reason = "hostile entity within 6 blocks".to_owned();
            return self.report(conn);
        }

        self.state = SafetyState::Normal;
        self.last_reason = "all safety checks nominal".to_owned();
        self.report(conn)
    }

    /// Strict allow-list entry point for untrusted action names (e.g. from LLM or external callers).
    pub fn verify_named_action(
        &self,
        action_name: &str,
        parameters: Value,
        max_duration_ms: u64,
        ctx: SafetyContext<'_>,
    ) -> Result<VerifiedAction, Box<ActionResult>> {
        let Some(action_type) = ActionType::from_name(action_name) else {
            let placeholder = AgentAction::new(ActionType::Stop, parameters, 0);
            return Err(Box::new(ActionResult::rejected(
                &placeholder,
                format!("action '{action_name}' is not on System 0 allow-list"),
            )));
        };
        let action = AgentAction::new(action_type, parameters, max_duration_ms);
        self.verify_action(action, ctx)
    }

    /// Verify an [`AgentAction`] against all System 0 safety invariants and issue a [`VerifiedAction`].
    pub fn verify_action(
        &self,
        action: AgentAction,
        ctx: SafetyContext<'_>,
    ) -> Result<VerifiedAction, Box<ActionResult>> {
        let SafetyContext {
            obs,
            conn,
            now_ms,
            max_obs_age_ms,
        } = ctx;
        if action.max_duration_ms == 0
            || action.max_duration_ms > self.settings.max_action_duration_ms
        {
            return Err(Box::new(ActionResult::rejected(
                &action,
                format!(
                    "max_duration_ms ({}) must be in 1..={}",
                    action.max_duration_ms, self.settings.max_action_duration_ms
                ),
            )));
        }

        if self.emergency_latched && !action.action_type.is_allowed_before_reobservation() {
            return Err(Box::new(ActionResult::rejected(
                &action,
                "emergency stop is active; only stop/observe allowed",
            )));
        }

        if self.paused && !action.action_type.is_allowed_before_reobservation() {
            return Err(Box::new(ActionResult::rejected(
                &action,
                "agent is paused; mutating actions are blocked",
            )));
        }

        if self.mode == AgentMode::ReadOnly && action.action_type.is_mutating() {
            return Err(Box::new(ActionResult::rejected(
                &action,
                "agent is in read_only mode; mutating actions are blocked",
            )));
        }

        if conn.state != ConnectionState::Connected {
            return Err(Box::new(ActionResult::rejected(
                &action,
                "adapter is disconnected; cannot execute Minecraft action",
            )));
        }

        // Enforce re-observation after disconnect, timeout, or event lag before any other action.
        if conn.needs_reobservation && !action.action_type.is_allowed_before_reobservation() {
            return Err(Box::new(ActionResult::rejected(
                &action,
                "re-observation required before executing actions",
            )));
        }

        if action.action_type.is_mutating() {
            let Some(obs) = obs else {
                return Err(Box::new(ActionResult::rejected(
                    &action,
                    "cannot execute mutating action without a valid observation",
                )));
            };
            if !obs.world.connected {
                return Err(Box::new(ActionResult::rejected(
                    &action,
                    "Minecraft session is disconnected",
                )));
            }
            if let Err(stale) = obs.ensure_fresh(now_ms, max_obs_age_ms, conn.epoch) {
                return Err(Box::new(ActionResult::rejected(
                    &action,
                    format!("refusing mutating action on stale observation: {stale}"),
                )));
            }
            if !self.state.allows_mutating_actions() {
                let permitted = match self.state {
                    SafetyState::Caution => action.action_type.is_allowed_in_caution(),
                    SafetyState::Recovery => action.action_type.is_allowed_in_recovery(),
                    SafetyState::Retreat => action.action_type.is_allowed_in_retreat(),
                    SafetyState::Emergency | SafetyState::Paused => false,
                    SafetyState::Normal => true,
                };
                if !permitted {
                    return Err(Box::new(ActionResult::rejected(
                        &action,
                        format!(
                            "mutating action '{}' blocked in System 0 state '{}'",
                            action.action_type.as_str(),
                            self.state.as_str()
                        ),
                    )));
                }
            }
        }

        let wire_command = action
            .to_wire_command()
            .map_err(|reason| Box::new(ActionResult::rejected(&action, reason)))?;

        Ok(VerifiedAction::new_verified(action, wire_command))
    }

    fn report(&self, conn: &ConnectionStatus) -> SafetyReport {
        SafetyReport {
            state: self.state,
            reason: self.last_reason.clone(),
            stagnant: self.watchdog.is_stagnant(),
            emergency_stop_active: self.emergency_latched,
            needs_reobservation: conn.needs_reobservation,
        }
    }
}

fn has_nearby_hostile(obs: &Observation, radius: f32) -> bool {
    obs.entities.as_ref().is_some_and(|list| {
        list.iter().any(|e| {
            e.category.as_deref() == Some("hostile")
                && e.distance.is_some_and(|d| d <= radius)
        })
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::minecraft::{ActionExecutor, MinecraftAdapter};
    use crate::minecraft::action::ActionStatus;
    use crate::minecraft::observation::Observation;
    use crate::protocol::{AdapterError, AgentEvent};
    use futures_util::future::BoxFuture;
    use mcbe_rs_types::command::Command;
    use serde_json::json;
    use std::sync::Arc;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::time::Duration;
    use tokio::sync::broadcast;

    struct MockAdapter {
        status: ConnectionStatus,
        delay_ms: u64,
        cancel_calls: Arc<AtomicUsize>,
        events: broadcast::Sender<AgentEvent>,
    }

    impl MockAdapter {
        fn connected(delay_ms: u64) -> Self {
            let (events, _) = broadcast::channel(16);
            Self {
                status: ConnectionStatus {
                    state: ConnectionState::Connected,
                    epoch: 1,
                    needs_reobservation: false,
                    last_error: None,
                },
                delay_ms,
                cancel_calls: Arc::new(AtomicUsize::new(0)),
                events,
            }
        }
    }

    impl crate::minecraft::MinecraftAdapter for MockAdapter {
        fn connect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
            Box::pin(async { Ok(()) })
        }
        fn disconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
            Box::pin(async { Ok(()) })
        }
        fn reconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
            Box::pin(async { Ok(()) })
        }
        fn connection_status(&self) -> ConnectionStatus {
            self.status.clone()
        }
        fn ping(&self) -> BoxFuture<'_, Result<bool, AdapterError>> {
            Box::pin(async { Ok(true) })
        }
        fn observe_raw(&self) -> BoxFuture<'_, Result<Value, AdapterError>> {
            Box::pin(async { Ok(json!({"connected": true})) })
        }
        fn send_command(
            &self,
            _command: Command,
            timeout: Duration,
        ) -> BoxFuture<'_, Result<Value, AdapterError>> {
            let delay = Duration::from_millis(self.delay_ms);
            Box::pin(async move {
                if delay > timeout {
                    tokio::time::sleep(timeout).await;
                    return Err(AdapterError::Timeout {
                        request_id: "mock-req".to_owned(),
                        timeout_ms: timeout.as_millis() as u64,
                    });
                }
                if !delay.is_zero() {
                    tokio::time::sleep(delay).await;
                }
                Ok(json!({"accepted": true}))
            })
        }
        fn cancel_all(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
            self.cancel_calls.fetch_add(1, Ordering::SeqCst);
            Box::pin(async { Ok(()) })
        }
        fn subscribe_events(&self) -> broadcast::Receiver<AgentEvent> {
            self.events.subscribe()
        }
    }

    fn healthy_obs(ts: u64, epoch: u64) -> Observation {
        Observation::from_api_value(
            json!({
                "connected": true,
                "phase": "Initialized",
                "predicted_feet": [0.0, 64.0, 0.0],
                "vitals": { "health": 20.0, "max_health": 20.0, "hunger": 20.0 },
                "actors": []
            }),
            ts,
            epoch,
        )
        .unwrap()
    }

    #[test]
    fn allow_list_rejects_prohibited_and_unknown_commands() {
        let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
        let conn = ConnectionStatus {
            state: ConnectionState::Connected,
            epoch: 1,
            needs_reobservation: false,
            last_error: None,
        };
        let obs = healthy_obs(1000, 1);
        guard.evaluate(Some(&obs), &conn, 1000, 5000);

        let ctx = SafetyContext {
            obs: Some(&obs),
            conn: &conn,
            now_ms: 1000,
            max_obs_age_ms: 5000,
        };
        for forbidden in [
            "execute_command",
            "take_creative_item",
            "clear_account",
            "disconnect",
            "unknown_op",
            "/tp",
        ] {
            let res = guard
                .verify_named_action(forbidden, json!({}), 500, ctx)
                .unwrap_err();
            assert_eq!(res.status, ActionStatus::Rejected);
        }
    }

    #[test]
    fn vitals_and_disconnect_drive_safety_state_transitions() {
        let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
        let conn = ConnectionStatus {
            state: ConnectionState::Connected,
            epoch: 1,
            needs_reobservation: false,
            last_error: None,
        };

        let low_hp = Observation::from_api_value(
            json!({"connected": true, "vitals": {"health": 3.0, "max_health": 20.0}}),
            1000,
            1,
        )
        .unwrap();
        assert_eq!(
            guard.evaluate(Some(&low_hp), &conn, 1000, 5000).state,
            SafetyState::Emergency
        );

        let walk = AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 500);
        let rejected = guard
            .verify_action(
                walk,
                SafetyContext {
                    obs: Some(&low_hp),
                    conn: &conn,
                    now_ms: 1000,
                    max_obs_age_ms: 5000,
                },
            )
            .unwrap_err();
        assert_eq!(rejected.status, ActionStatus::Rejected);

        // Disconnect triggers Emergency when stop_on_disconnect is true.
        let disc = ConnectionStatus {
            state: ConnectionState::Disconnected,
            epoch: 1,
            needs_reobservation: true,
            last_error: Some("lost".to_owned()),
        };
        assert_eq!(
            guard.evaluate(Some(&healthy_obs(1000, 1)), &disc, 1000, 5000).state,
            SafetyState::Emergency
        );
    }

    #[test]
    fn needs_reobservation_blocks_mutating_actions() {
        let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
        let conn = ConnectionStatus {
            state: ConnectionState::Connected,
            epoch: 1,
            needs_reobservation: true,
            last_error: None,
        };
        let obs = healthy_obs(1000, 1);
        assert_eq!(
            guard.evaluate(Some(&obs), &conn, 1000, 5000).state,
            SafetyState::Caution
        );

        let ctx = SafetyContext {
            obs: Some(&obs),
            conn: &conn,
            now_ms: 1000,
            max_obs_age_ms: 5000,
        };
        let walk = AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 500);
        assert!(guard.verify_action(walk, ctx).is_err());

        let observe = AgentAction::new(ActionType::Observe, json!({}), 500);
        assert!(guard.verify_action(observe, ctx).is_ok());
    }

    #[tokio::test]
    async fn executor_enforces_single_concurrency_and_timeout_cancellation() {
        let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
        let adapter = Arc::new(MockAdapter::connected(250));
        let conn = adapter.connection_status();
        let obs = healthy_obs(1000, 1);
        guard.evaluate(Some(&obs), &conn, 1000, 5000);

        let executor = ActionExecutor::new();

        let ctx = SafetyContext {
            obs: Some(&obs),
            conn: &conn,
            now_ms: 1000,
            max_obs_age_ms: 5000,
        };

        // 1. Timeout triggers cancel_all and requires_reobservation = true.
        let v_timeout = guard
            .verify_action(
                AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 100),
                ctx,
            )
            .unwrap();
        let res = executor.execute_verified(v_timeout, adapter.as_ref()).await;
        assert_eq!(res.status, ActionStatus::Timeout);
        assert!(res.requires_reobservation);
        assert_eq!(adapter.cancel_calls.load(Ordering::SeqCst), 1);

        // 2. Concurrent execution is rejected (max_concurrent_actions = 1).
        let v1 = guard
            .verify_action(
                AgentAction::new(ActionType::Wait, json!({"duration_ms": 200}), 500),
                ctx,
            )
            .unwrap();
        let v2 = guard
            .verify_action(AgentAction::new(ActionType::Observe, json!({}), 500), ctx)
            .unwrap();

        let exec_clone = executor.clone();
        let adapter_clone = adapter.clone();
        let h1 = tokio::spawn(async move { exec_clone.execute_verified(v1, adapter_clone.as_ref()).await });
        tokio::time::sleep(Duration::from_millis(30)).await;
        let r2 = executor.execute_verified(v2, adapter.as_ref()).await;
        assert_eq!(r2.status, ActionStatus::Rejected);
        let r1 = h1.await.unwrap();
        assert_eq!(r1.status, ActionStatus::Completed);
    }

    #[test]
    fn stagnation_watchdog_triggers_on_unchanged_position() {
        let mut wd = StagnationWatchdog::new(3, 3, 0.25);
        let obs = healthy_obs(1000, 1);
        for _ in 0..4 {
            wd.observe(&obs);
        }
        assert!(wd.is_stagnant());
        wd.reset();
        assert!(!wd.is_stagnant());
    }
}
