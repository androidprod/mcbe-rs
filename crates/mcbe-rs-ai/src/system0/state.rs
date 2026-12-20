//! System 0 safety state machine definitions.

use serde::{Deserialize, Serialize};

/// Top-priority safety states managed exclusively by System 0.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SafetyState {
    Normal,
    Caution,
    Retreat,
    Recovery,
    Emergency,
    Paused,
}

impl SafetyState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Normal => "normal",
            Self::Caution => "caution",
            Self::Retreat => "retreat",
            Self::Recovery => "recovery",
            Self::Emergency => "emergency",
            Self::Paused => "paused",
        }
    }

    /// True if active exploration / world-mutating actions are allowed in this state.
    pub const fn allows_mutating_actions(self) -> bool {
        matches!(self, Self::Normal)
    }
}

/// Diagnostic snapshot of the latest System 0 evaluation.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct SafetyReport {
    pub state: SafetyState,
    pub reason: String,
    pub stagnant: bool,
    pub emergency_stop_active: bool,
    pub needs_reobservation: bool,
}
