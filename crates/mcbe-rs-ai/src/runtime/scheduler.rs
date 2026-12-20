//! Periodic scheduling for observation, memory checkpoints, and System 2 reflection.

use crate::config::Settings;

#[derive(Clone, Debug)]
pub struct LoopScheduler {
    pub tick_interval_ms: u64,
    pub observation_interval_ms: u64,
    pub checkpoint_interval_ms: u64,
    pub reflection_interval_ms: u64,
    last_observation_ms: Option<u64>,
    last_checkpoint_ms: Option<u64>,
    last_reflection_ms: Option<u64>,
}

impl LoopScheduler {
    pub fn from_settings(settings: &Settings) -> Self {
        Self {
            tick_interval_ms: settings.agent.tick_interval_ms,
            observation_interval_ms: settings.agent.observation_interval_ms,
            checkpoint_interval_ms: settings.memory.checkpoint_interval_seconds.saturating_mul(1000),
            reflection_interval_ms: settings
                .system2
                .reflection_interval_seconds
                .saturating_mul(1000),
            last_observation_ms: None,
            last_checkpoint_ms: None,
            last_reflection_ms: None,
        }
    }

    pub fn should_observe(&self, now_ms: u64, force: bool) -> bool {
        if force {
            return true;
        }
        match self.last_observation_ms {
            None => true,
            Some(prev) => now_ms.saturating_sub(prev) >= self.observation_interval_ms,
        }
    }

    pub fn mark_observed(&mut self, now_ms: u64) {
        self.last_observation_ms = Some(now_ms);
    }

    pub fn should_checkpoint(&self, now_ms: u64) -> bool {
        match self.last_checkpoint_ms {
            None => true,
            Some(prev) => now_ms.saturating_sub(prev) >= self.checkpoint_interval_ms,
        }
    }

    pub fn mark_checkpointed(&mut self, now_ms: u64) {
        self.last_checkpoint_ms = Some(now_ms);
    }

    pub fn should_reflect(&self, now_ms: u64) -> bool {
        match self.last_reflection_ms {
            None => false,
            Some(prev) => now_ms.saturating_sub(prev) >= self.reflection_interval_ms,
        }
    }

    pub fn init_reflection_clock(&mut self, now_ms: u64) {
        self.last_reflection_ms = Some(now_ms);
    }

    pub fn mark_reflected(&mut self, now_ms: u64) {
        self.last_reflection_ms = Some(now_ms);
    }
}
