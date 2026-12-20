//! Watchdog for stagnation detection (unchanged position or repeated action failures).

use crate::minecraft::action::{ActionResult, ActionStatus};
use crate::minecraft::observation::Observation;

/// Detects when the agent stops making physical or behavioral progress.
#[derive(Clone, Debug)]
pub struct StagnationWatchdog {
    last_position: Option<[f32; 3]>,
    unchanged_ticks: u32,
    consecutive_failures: u32,
    max_unchanged_ticks: u32,
    max_consecutive_failures: u32,
    min_movement_delta: f32,
}

impl Default for StagnationWatchdog {
    fn default() -> Self {
        Self::new(8, 3, 0.25)
    }
}

impl StagnationWatchdog {
    pub fn new(
        max_unchanged_ticks: u32,
        max_consecutive_failures: u32,
        min_movement_delta: f32,
    ) -> Self {
        Self {
            last_position: None,
            unchanged_ticks: 0,
            consecutive_failures: 0,
            max_unchanged_ticks: max_unchanged_ticks.max(2),
            max_consecutive_failures: max_consecutive_failures.max(1),
            min_movement_delta: min_movement_delta.max(0.01),
        }
    }

    pub fn observe(&mut self, obs: &Observation) {
        let pos = obs
            .player
            .as_ref()
            .and_then(|p| p.predicted_feet.or(p.server_eye));
        let Some(pos) = pos else {
            return;
        };
        if let Some(prev) = self.last_position {
            let dx = pos[0] - prev[0];
            let dy = pos[1] - prev[1];
            let dz = pos[2] - prev[2];
            let dist_sq = dx * dx + dy * dy + dz * dz;
            if dist_sq < self.min_movement_delta * self.min_movement_delta {
                self.unchanged_ticks = self.unchanged_ticks.saturating_add(1);
            } else {
                self.unchanged_ticks = 0;
                self.last_position = Some(pos);
            }
        } else {
            self.last_position = Some(pos);
            self.unchanged_ticks = 0;
        }
    }

    pub fn record_action_result(&mut self, result: &ActionResult) {
        match result.status {
            ActionStatus::Completed => {
                self.consecutive_failures = 0;
            }
            ActionStatus::Failed | ActionStatus::Timeout | ActionStatus::Rejected => {
                self.consecutive_failures = self.consecutive_failures.saturating_add(1);
            }
            ActionStatus::Accepted | ActionStatus::Running | ActionStatus::Cancelled => {}
        }
    }

    pub fn is_stagnant(&self) -> bool {
        self.unchanged_ticks >= self.max_unchanged_ticks
            || self.consecutive_failures >= self.max_consecutive_failures
    }

    pub fn unchanged_ticks(&self) -> u32 {
        self.unchanged_ticks
    }

    pub fn consecutive_failures(&self) -> u32 {
        self.consecutive_failures
    }

    pub fn reset(&mut self) {
        self.unchanged_ticks = 0;
        self.consecutive_failures = 0;
    }
}
