//! Action lifecycle, allow-listed action types, `VerifiedAction` token, and single-flight `ActionExecutor`.

use crate::minecraft::MinecraftAdapter;
use crate::minecraft::observation::current_unix_ms;
use crate::protocol::AdapterError;
use mcbe_rs_types::command::{Command, MinePhase};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::VecDeque;
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tokio::sync::{Mutex, Notify, Semaphore};
use uuid::Uuid;

const MAX_IN_MEMORY_HISTORY: usize = 256;

/// Allow-listed survival actions that the autonomous AI is permitted to request.
///
/// Prohibited operations such as `execute_command`, `take_creative_item`, and
/// `clear_account` are structurally absent from this enum and rejected by [`ActionType::from_name`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ActionType {
    Observe,
    CheckStatus,
    Raycast,
    ScanNearbyBlocks,
    Wait,
    Stop,
    Look,
    LookDelta,
    WalkZ,
    WalkX,
    Jump,
    Navigate,
    PickupItems,
    SelectHotbar,
    ConsumeItem,
    MineBlock,
}

impl ActionType {
    /// Strict allow-list parser. Any unknown or prohibited operation name returns `None`.
    pub fn from_name(name: &str) -> Option<Self> {
        match name.trim() {
            "observe" => Some(Self::Observe),
            "check_status" => Some(Self::CheckStatus),
            "raycast" => Some(Self::Raycast),
            "scan_nearby_blocks" => Some(Self::ScanNearbyBlocks),
            "wait" => Some(Self::Wait),
            "stop" => Some(Self::Stop),
            "look" => Some(Self::Look),
            "look_delta" => Some(Self::LookDelta),
            "walk_z" => Some(Self::WalkZ),
            "walk_x" => Some(Self::WalkX),
            "jump" => Some(Self::Jump),
            "navigate" => Some(Self::Navigate),
            "pickup_items" => Some(Self::PickupItems),
            "select_hotbar" => Some(Self::SelectHotbar),
            "consume_item" => Some(Self::ConsumeItem),
            "mine_block" => Some(Self::MineBlock),
            _ => None,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Observe => "observe",
            Self::CheckStatus => "check_status",
            Self::Raycast => "raycast",
            Self::ScanNearbyBlocks => "scan_nearby_blocks",
            Self::Wait => "wait",
            Self::Stop => "stop",
            Self::Look => "look",
            Self::LookDelta => "look_delta",
            Self::WalkZ => "walk_z",
            Self::WalkX => "walk_x",
            Self::Jump => "jump",
            Self::Navigate => "navigate",
            Self::PickupItems => "pickup_items",
            Self::SelectHotbar => "select_hotbar",
            Self::ConsumeItem => "consume_item",
            Self::MineBlock => "mine_block",
        }
    }

    /// True if this action only reads state or halts movement (safe even in ReadOnly/Recovery/Caution).
    pub const fn is_read_only_or_halt(self) -> bool {
        matches!(
            self,
            Self::Observe
                | Self::CheckStatus
                | Self::Raycast
                | Self::ScanNearbyBlocks
                | Self::Wait
                | Self::Stop
        )
    }

    /// True if this action is permitted when `needs_reobservation` is set.
    pub const fn is_allowed_before_reobservation(self) -> bool {
        matches!(self, Self::Observe | Self::CheckStatus | Self::Stop)
    }

    /// True if this action is an active world/movement mutation.
    pub const fn is_mutating(self) -> bool {
        !self.is_read_only_or_halt()
    }
}

/// Lifecycle state of an [`AgentAction`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ActionStatus {
    Accepted,
    Running,
    Completed,
    Rejected,
    Cancelled,
    Failed,
    Timeout,
}

impl ActionStatus {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Accepted => "accepted",
            Self::Running => "running",
            Self::Completed => "completed",
            Self::Rejected => "rejected",
            Self::Cancelled => "cancelled",
            Self::Failed => "failed",
            Self::Timeout => "timeout",
        }
    }
}

/// Structured action request created by System 1 / Skills before System 0 verification.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct AgentAction {
    pub action_id: String,
    pub action_type: ActionType,
    pub parameters: Value,
    pub max_duration_ms: u64,
    pub status: ActionStatus,
}

impl AgentAction {
    pub fn new(action_type: ActionType, parameters: Value, max_duration_ms: u64) -> Self {
        Self {
            action_id: Uuid::new_v4().to_string(),
            action_type,
            parameters,
            max_duration_ms,
            status: ActionStatus::Accepted,
        }
    }

    /// Convert this allow-listed action into the corresponding `mcbe-rs-types` [`Command`],
    /// validating parameters strictly. Returns `Ok(None)` for local-only actions (`Wait`).
    pub fn to_wire_command(&self) -> Result<Option<Command>, String> {
        match self.action_type {
            ActionType::Observe | ActionType::CheckStatus => Ok(Some(Command::Observation)),
            ActionType::Raycast => {
                let max_distance = self
                    .parameters
                    .get("max_distance")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(5.0);
                if !max_distance.is_finite() || !(0.5..=16.0).contains(&max_distance) {
                    return Err("raycast max_distance must be in [0.5, 16.0]".to_owned());
                }
                Ok(Some(Command::Raycast {
                    max_distance: Some(max_distance),
                }))
            }
            ActionType::ScanNearbyBlocks => {
                let radius = self
                    .parameters
                    .get("radius")
                    .and_then(Value::as_u64)
                    .map(|v| v.min(12) as u8)
                    .unwrap_or(6);
                let height = self
                    .parameters
                    .get("height")
                    .and_then(Value::as_u64)
                    .map(|v| v.min(16) as u8)
                    .unwrap_or(8);
                let filter = self
                    .parameters
                    .get("filter")
                    .and_then(Value::as_str)
                    .map(str::to_owned);
                let limit = self
                    .parameters
                    .get("limit")
                    .and_then(Value::as_u64)
                    .map(|v| v.min(512) as u16)
                    .unwrap_or(128);
                Ok(Some(Command::GetNearbyBlocks {
                    center: None,
                    radius: Some(radius),
                    height: Some(height),
                    filter,
                    only_mineable: None,
                    limit: Some(limit),
                }))
            }
            ActionType::Wait => {
                let duration_ms = self
                    .parameters
                    .get("duration_ms")
                    .and_then(Value::as_u64)
                    .unwrap_or(self.max_duration_ms);
                if duration_ms == 0 || duration_ms > self.max_duration_ms {
                    return Err("wait duration_ms must be in 1..=max_duration_ms".to_owned());
                }
                Ok(None)
            }
            ActionType::Stop => Ok(Some(Command::Stop)),
            ActionType::Look => {
                let pitch = req_f32(&self.parameters, "pitch")?;
                let yaw = req_f32(&self.parameters, "yaw")?;
                if !(-90.0..=90.0).contains(&pitch) {
                    return Err("look pitch must be in [-90, 90]".to_owned());
                }
                Ok(Some(Command::Look { pitch, yaw }))
            }
            ActionType::LookDelta => {
                let delta_pitch = req_f32(&self.parameters, "delta_pitch")?;
                let delta_yaw = req_f32(&self.parameters, "delta_yaw")?;
                if !(-90.0..=90.0).contains(&delta_pitch) || !(-180.0..=180.0).contains(&delta_yaw)
                {
                    return Err("look_delta out of safe range".to_owned());
                }
                Ok(Some(Command::LookDelta {
                    delta_pitch,
                    delta_yaw,
                }))
            }
            ActionType::WalkZ => {
                let distance = req_f32(&self.parameters, "distance")?;
                if !(-4.0..=4.0).contains(&distance) {
                    return Err("walk_z distance must be in [-4.0, 4.0]".to_owned());
                }
                Ok(Some(Command::Walk { distance }))
            }
            ActionType::WalkX => {
                let distance = req_f32(&self.parameters, "distance")?;
                if !(-4.0..=4.0).contains(&distance) {
                    return Err("walk_x distance must be in [-4.0, 4.0]".to_owned());
                }
                Ok(Some(Command::WalkX { distance }))
            }
            ActionType::Jump => Ok(Some(Command::Jump)),
            ActionType::Navigate => {
                let target = req_ivec3(&self.parameters, "target")?;
                Ok(Some(Command::Navigate3d {
                    target: Some(target),
                }))
            }
            ActionType::PickupItems => {
                let radius = self
                    .parameters
                    .get("radius")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(4.0);
                if !radius.is_finite() || !(0.5..=8.0).contains(&radius) {
                    return Err("pickup_items radius must be in [0.5, 8.0]".to_owned());
                }
                Ok(Some(Command::PickupItems {
                    radius: Some(radius),
                    runtime_id: None,
                }))
            }
            ActionType::SelectHotbar => {
                let slot = self
                    .parameters
                    .get("slot")
                    .and_then(Value::as_u64)
                    .ok_or_else(|| "select_hotbar requires integer 'slot'".to_owned())?;
                if slot > 8 {
                    return Err("select_hotbar slot must be in 0..=8".to_owned());
                }
                Ok(Some(Command::SelectHotbar { slot: slot as u8 }))
            }
            ActionType::ConsumeItem => {
                let item = self
                    .parameters
                    .get("item")
                    .and_then(Value::as_str)
                    .map(str::to_owned);
                let slot = self
                    .parameters
                    .get("slot")
                    .and_then(Value::as_u64)
                    .map(|v| v as u8);
                if item.is_none() && slot.is_none() {
                    return Err("consume_item requires 'item' or 'slot'".to_owned());
                }
                if slot.is_some_and(|s| s > 35) {
                    return Err("consume_item slot must be in 0..=35".to_owned());
                }
                Ok(Some(Command::ConsumeItem {
                    slot,
                    item,
                    wait: Some(true),
                    use_duration_ms: Some(self.max_duration_ms.min(2000)),
                }))
            }
            ActionType::MineBlock => {
                let position = req_ivec3(&self.parameters, "position")?;
                let face = self
                    .parameters
                    .get("face")
                    .and_then(Value::as_u64)
                    .unwrap_or(1);
                if face > 5 {
                    return Err("mine_block face must be in 0..=5".to_owned());
                }
                Ok(Some(Command::Mine {
                    phase: Some(MinePhase::Start),
                    position: Some(position),
                    face: Some(face as u8),
                    aim: Some(true),
                    enforce_reach: Some(true),
                    wait: Some(false),
                    timeout_ms: Some(self.max_duration_ms),
                }))
            }
        }
    }
}

fn req_f32(params: &Value, key: &str) -> Result<f32, String> {
    let val = params
        .get(key)
        .and_then(Value::as_f64)
        .ok_or_else(|| format!("missing numeric parameter '{key}'"))? as f32;
    if !val.is_finite() {
        return Err(format!("parameter '{key}' must be finite"));
    }
    Ok(val)
}

fn req_ivec3(params: &Value, key: &str) -> Result<[i32; 3], String> {
    let arr = params
        .get(key)
        .and_then(Value::as_array)
        .ok_or_else(|| format!("missing array parameter '{key}'"))?;
    if arr.len() != 3 {
        return Err(format!("parameter '{key}' must have 3 integers"));
    }
    let mut out = [0i32; 3];
    for (i, v) in arr.iter().enumerate() {
        let n = v
            .as_i64()
            .ok_or_else(|| format!("parameter '{key}[{i}]' must be an integer"))?;
        out[i] = i32::try_from(n).map_err(|_| format!("parameter '{key}[{i}]' out of i32 range"))?;
    }
    Ok(out)
}

/// Proof token issued exclusively by System 0 after safety verification.
///
/// Because its inner fields are private and [`Self::new_verified`] is `pub(crate)`,
/// no caller outside System 0 can forge a `VerifiedAction` to bypass safety checks.
#[derive(Clone, Debug)]
pub struct VerifiedAction {
    action: AgentAction,
    wire_command: Option<Command>,
}

impl VerifiedAction {
    pub(crate) fn new_verified(action: AgentAction, wire_command: Option<Command>) -> Self {
        Self {
            action,
            wire_command,
        }
    }

    pub fn action(&self) -> &AgentAction {
        &self.action
    }
}

/// Immutable record of an executed (or rejected) action.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ActionResult {
    pub action_id: String,
    pub action_type: ActionType,
    pub parameters: Value,
    pub status: ActionStatus,
    pub started_at_ms: u64,
    pub finished_at_ms: u64,
    pub duration_ms: u64,
    pub output: Option<Value>,
    pub error: Option<String>,
    pub requires_reobservation: bool,
}

impl ActionResult {
    pub fn rejected(action: &AgentAction, reason: impl Into<String>) -> Self {
        let now = current_unix_ms();
        Self {
            action_id: action.action_id.clone(),
            action_type: action.action_type,
            parameters: action.parameters.clone(),
            status: ActionStatus::Rejected,
            started_at_ms: now,
            finished_at_ms: now,
            duration_ms: 0,
            output: None,
            error: Some(reason.into()),
            requires_reobservation: false,
        }
    }
}

/// Executes System 0-verified actions with single-concurrency enforcement,
/// hard timeout + cancellation, internal emergency stop, and result history.
#[derive(Clone)]
pub struct ActionExecutor {
    concurrency_gate: Arc<Semaphore>,
    emergency_stop: Arc<AtomicBool>,
    cancel_notify: Arc<Notify>,
    history: Arc<Mutex<VecDeque<ActionResult>>>,
}

impl Default for ActionExecutor {
    fn default() -> Self {
        Self::new()
    }
}

impl ActionExecutor {
    pub fn new() -> Self {
        Self {
            concurrency_gate: Arc::new(Semaphore::new(1)),
            emergency_stop: Arc::new(AtomicBool::new(false)),
            cancel_notify: Arc::new(Notify::new()),
            history: Arc::new(Mutex::new(VecDeque::with_capacity(MAX_IN_MEMORY_HISTORY))),
        }
    }

    /// Trigger internal emergency stop (independent of CLI) and notify any in-flight action.
    pub fn trigger_emergency_stop(&self) {
        self.emergency_stop.store(true, Ordering::SeqCst);
        self.cancel_notify.notify_waiters();
    }

    pub fn clear_emergency_stop(&self) {
        self.emergency_stop.store(false, Ordering::SeqCst);
    }

    pub fn is_emergency_stopped(&self) -> bool {
        self.emergency_stop.load(Ordering::SeqCst)
    }

    /// Cancel any currently running action and send `CancelAllActions` to the adapter.
    pub async fn cancel_active(&self, adapter: &dyn MinecraftAdapter) {
        self.cancel_notify.notify_waiters();
        let _ = adapter.cancel_all().await;
    }

    pub async fn recent_results(&self, limit: usize) -> Vec<ActionResult> {
        let guard = self.history.lock().await;
        guard.iter().rev().take(limit).cloned().collect()
    }

    async fn record(&self, result: ActionResult) -> ActionResult {
        let mut guard = self.history.lock().await;
        if guard.len() >= MAX_IN_MEMORY_HISTORY {
            guard.pop_front();
        }
        guard.push_back(result.clone());
        result
    }

    /// Execute a System 0-verified action. Only [`VerifiedAction`] is accepted.
    pub async fn execute_verified(
        &self,
        verified: VerifiedAction,
        adapter: &dyn MinecraftAdapter,
    ) -> ActionResult {
        let mut action = verified.action;
        if self.is_emergency_stopped() && action.action_type != ActionType::Stop {
            return self
                .record(ActionResult::rejected(
                    &action,
                    "internal emergency stop is active",
                ))
                .await;
        }

        let Ok(_permit) = self.concurrency_gate.clone().try_acquire_owned() else {
            return self
                .record(ActionResult::rejected(
                    &action,
                    "another action is already running (max_concurrent_actions = 1)",
                ))
                .await;
        };

        let started_at_ms = current_unix_ms();
        action.status = ActionStatus::Running;
        let max_duration = Duration::from_millis(action.max_duration_ms);

        let (status, output, error, requires_reobservation) = match verified.wire_command {
            None => {
                // Local-only Wait action, cancellable immediately.
                let wait_ms = action
                    .parameters
                    .get("duration_ms")
                    .and_then(Value::as_u64)
                    .unwrap_or(action.max_duration_ms)
                    .min(action.max_duration_ms);
                tokio::select! {
                    _ = tokio::time::sleep(Duration::from_millis(wait_ms)) => {
                        (ActionStatus::Completed, Some(json!({"waited_ms": wait_ms})), None, false)
                    }
                    _ = self.cancel_notify.notified() => {
                        (ActionStatus::Cancelled, None, Some("wait cancelled".to_owned()), false)
                    }
                }
            }
            Some(cmd) => {
                let send_fut = adapter.send_command(cmd, max_duration);
                tokio::select! {
                    res = send_fut => {
                        match res {
                            Ok(val) => (ActionStatus::Completed, Some(val), None, false),
                            Err(AdapterError::Timeout { request_id, timeout_ms }) => {
                                let _ = adapter.cancel_all().await;
                                (
                                    ActionStatus::Timeout,
                                    None,
                                    Some(format!("action timed out after {timeout_ms} ms (req={request_id})")),
                                    true,
                                )
                            }
                            Err(AdapterError::Disconnected(reason)) => {
                                (
                                    ActionStatus::Failed,
                                    None,
                                    Some(format!("disconnected during action: {reason}")),
                                    true,
                                )
                            }
                            Err(err) => {
                                (ActionStatus::Failed, None, Some(err.to_string()), false)
                            }
                        }
                    }
                    _ = self.cancel_notify.notified() => {
                        let _ = adapter.cancel_all().await;
                        (
                            ActionStatus::Cancelled,
                            None,
                            Some("action cancelled by watchdog or emergency stop".to_owned()),
                            true,
                        )
                    }
                }
            }
        };

        let finished_at_ms = current_unix_ms();
        let result = ActionResult {
            action_id: action.action_id,
            action_type: action.action_type,
            parameters: action.parameters,
            status,
            started_at_ms,
            finished_at_ms,
            duration_ms: finished_at_ms.saturating_sub(started_at_ms),
            output,
            error,
            requires_reobservation,
        };
        self.record(result).await
    }
}
