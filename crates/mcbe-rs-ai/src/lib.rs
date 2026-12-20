//! Autonomous Minecraft Bedrock AI Agent (`mcbe-rs-ai`).
//!
//! 3-layer autonomous architecture:
//! - `system0`: Safety control, allow-list verification, watchdog, emergency stop.
//! - `system1`: Fast action selection (`Policy` trait + `RuleBasedPolicy`) & `skills`.
//! - `system2`: Local `llama.cpp` planner, goal manager, and reflection.
//! - `minecraft`: `mcbe-rs-api` WebSocket adapter, unified `Observation`, `ActionExecutor`.
//! - `memory`: Non-blocking SQLite (WAL) persistence & restart recovery.
//! - `runtime`: 8-step lifecycle recovery, scheduler, and `Orchestrator`.

pub mod config;
pub mod memory;
pub mod minecraft;
pub mod protocol;
pub mod runtime;
pub mod skills;
pub mod system0;
pub mod system1;
pub mod system2;
