//! Long-term and short-term goal lifecycle manager backed by SQLite Memory.

use crate::memory::{GoalKind, GoalRecord, GoalStatus, MemoryDb};
use crate::minecraft::observation::current_unix_ms;
use crate::protocol::LlmPlanResponse;
use anyhow::Result;
use uuid::Uuid;

#[derive(Clone, Debug, Default)]
pub struct GoalManager {
    long_term: Option<GoalRecord>,
    short_term: Option<GoalRecord>,
}

impl GoalManager {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn long_term(&self) -> Option<&GoalRecord> {
        self.long_term.as_ref()
    }

    pub fn short_term(&self) -> Option<&GoalRecord> {
        self.short_term.as_ref()
    }

    pub fn active_goal_id(&self) -> Option<&str> {
        self.short_term
            .as_ref()
            .or(self.long_term.as_ref())
            .map(|g| g.goal_id.as_str())
    }

    /// Restore active goals from SQLite on startup.
    pub async fn restore_from_memory(&mut self, memory: &MemoryDb) -> Result<()> {
        let active = memory.list_goals(true, 16).await?;
        self.long_term = active
            .iter()
            .find(|g| g.kind == GoalKind::LongTerm)
            .cloned();
        self.short_term = active
            .iter()
            .find(|g| g.kind == GoalKind::ShortTerm)
            .cloned();
        Ok(())
    }

    /// Ensure at least one safe survival goal exists (used when LLM is offline or starting up).
    pub async fn ensure_default_goal(&mut self, memory: &MemoryDb) -> Result<GoalRecord> {
        if let Some(st) = &self.short_term {
            return Ok(st.clone());
        }
        let now = current_unix_ms();
        let goal = GoalRecord {
            goal_id: Uuid::new_v4().to_string(),
            parent_goal_id: self.long_term.as_ref().map(|g| g.goal_id.clone()),
            kind: GoalKind::ShortTerm,
            title: "Observe surroundings and maintain survival safety".to_owned(),
            description: "Default autonomous fallback goal when no LLM goal is active.".to_owned(),
            status: GoalStatus::Active,
            priority: 5,
            created_at_ms: now,
            updated_at_ms: now,
        };
        memory.upsert_goal(&goal).await?;
        self.short_term = Some(goal.clone());
        Ok(goal)
    }

    /// Apply a validated LLM plan, updating or replacing goals in SQLite.
    pub async fn apply_plan(
        &mut self,
        plan: &LlmPlanResponse,
        memory: &MemoryDb,
    ) -> Result<GoalRecord> {
        let now = current_unix_ms();

        if let Some(status) = plan.goal_status.as_deref()
            && let Some(prev) = &self.short_term
        {
            match status {
                "completed" => {
                    memory
                        .update_goal_status(&prev.goal_id, GoalStatus::Completed)
                        .await?;
                    self.short_term = None;
                }
                "blocked" => {
                    memory
                        .update_goal_status(&prev.goal_id, GoalStatus::Failed)
                        .await?;
                    self.short_term = None;
                }
                _ => {}
            }
        }

        if let Some(lt_title) = &plan.long_term_goal
            && !lt_title.trim().is_empty()
        {
            let needs_new_lt = self
                .long_term
                .as_ref()
                .is_none_or(|g| g.title != lt_title.trim());
            if needs_new_lt {
                if let Some(old_lt) = &self.long_term {
                    memory
                        .update_goal_status(&old_lt.goal_id, GoalStatus::Superseded)
                        .await?;
                }
                let lt = GoalRecord {
                    goal_id: Uuid::new_v4().to_string(),
                    parent_goal_id: None,
                    kind: GoalKind::LongTerm,
                    title: lt_title.trim().to_owned(),
                    description: plan.analysis.clone(),
                    status: GoalStatus::Active,
                    priority: 10,
                    created_at_ms: now,
                    updated_at_ms: now,
                };
                memory.upsert_goal(&lt).await?;
                self.long_term = Some(lt);
            }
        }

        let new_title = plan.short_term_goal.trim();
        if let Some(existing) = &mut self.short_term
            && existing.title == new_title
        {
            existing.description = plan.analysis.clone();
            existing.updated_at_ms = now;
            memory.upsert_goal(existing).await?;
            return Ok(existing.clone());
        }

        if let Some(old_st) = &self.short_term {
            memory
                .update_goal_status(&old_st.goal_id, GoalStatus::Superseded)
                .await?;
        }

        let st = GoalRecord {
            goal_id: Uuid::new_v4().to_string(),
            parent_goal_id: self.long_term.as_ref().map(|g| g.goal_id.clone()),
            kind: GoalKind::ShortTerm,
            title: new_title.to_owned(),
            description: plan.analysis.clone(),
            status: GoalStatus::Active,
            priority: 8,
            created_at_ms: now,
            updated_at_ms: now,
        };
        memory.upsert_goal(&st).await?;
        self.short_term = Some(st.clone());
        Ok(st)
    }

    pub async fn mark_short_term_completed(&mut self, memory: &MemoryDb) -> Result<()> {
        if let Some(st) = self.short_term.take() {
            memory
                .update_goal_status(&st.goal_id, GoalStatus::Completed)
                .await?;
        }
        Ok(())
    }

    pub async fn mark_short_term_failed(&mut self, memory: &MemoryDb) -> Result<()> {
        if let Some(st) = self.short_term.take() {
            memory
                .update_goal_status(&st.goal_id, GoalStatus::Failed)
                .await?;
        }
        Ok(())
    }
}
