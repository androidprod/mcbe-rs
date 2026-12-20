//! Persistent `agent_state` and `goals` storage operations.

use crate::memory::MemoryDb;
use crate::minecraft::observation::{Observation, current_unix_ms};
use crate::system0::SafetyState;
use anyhow::{Context, Result};
use rusqlite::{OptionalExtension, params};
use serde::{Deserialize, Serialize};

/// Out-of-band operator control signal written by CLI commands (`pause` / `resume` / `stop`).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ControlSignal {
    None,
    Pause,
    Resume,
    Stop,
}

impl ControlSignal {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::Pause => "pause",
            Self::Resume => "resume",
            Self::Stop => "stop",
        }
    }

    pub fn parse(s: &str) -> Self {
        match s {
            "pause" => Self::Pause,
            "resume" => Self::Resume,
            "stop" => Self::Stop,
            _ => Self::None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PersistedAgentState {
    pub agent_name: String,
    pub safety_state: String,
    pub control_signal: ControlSignal,
    pub current_goal_id: Option<String>,
    pub last_observation_json: Option<String>,
    pub updated_at_ms: u64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalKind {
    LongTerm,
    ShortTerm,
}

impl GoalKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::LongTerm => "long_term",
            Self::ShortTerm => "short_term",
        }
    }

    pub fn parse(s: &str) -> Self {
        match s {
            "long_term" => Self::LongTerm,
            _ => Self::ShortTerm,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalStatus {
    Active,
    Completed,
    Failed,
    Superseded,
}

impl GoalStatus {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Active => "active",
            Self::Completed => "completed",
            Self::Failed => "failed",
            Self::Superseded => "superseded",
        }
    }

    pub fn parse(s: &str) -> Self {
        match s {
            "active" => Self::Active,
            "completed" => Self::Completed,
            "failed" => Self::Failed,
            _ => Self::Superseded,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct GoalRecord {
    pub goal_id: String,
    pub parent_goal_id: Option<String>,
    pub kind: GoalKind,
    pub title: String,
    pub description: String,
    pub status: GoalStatus,
    pub priority: i32,
    pub created_at_ms: u64,
    pub updated_at_ms: u64,
}

impl MemoryDb {
    pub async fn save_agent_state(
        &self,
        agent_name: &str,
        safety_state: SafetyState,
        current_goal_id: Option<&str>,
        last_observation: Option<&Observation>,
    ) -> Result<()> {
        let agent_name = agent_name.to_owned();
        let safety = safety_state.as_str().to_owned();
        let goal_id = current_goal_id.map(str::to_owned);
        let obs_json = last_observation
            .map(serde_json::to_string)
            .transpose()
            .context("failed to serialize last_observation")?;
        let now = current_unix_ms() as i64;

        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO agent_state (id, agent_name, safety_state, control_signal, current_goal_id, last_observation_json, updated_at_ms)
                VALUES (1, ?1, ?2, 'none', ?3, ?4, ?5)
                ON CONFLICT(id) DO UPDATE SET
                    agent_name = excluded.agent_name,
                    safety_state = excluded.safety_state,
                    current_goal_id = excluded.current_goal_id,
                    last_observation_json = excluded.last_observation_json,
                    updated_at_ms = excluded.updated_at_ms
                "#,
                params![agent_name, safety, goal_id, obs_json, now],
            )?;
            Ok(())
        })
        .await
    }

    pub async fn load_agent_state(&self) -> Result<Option<PersistedAgentState>> {
        self.with_conn(|conn| {
            let row = conn
                .query_row(
                    r#"
                    SELECT agent_name, safety_state, control_signal, current_goal_id, last_observation_json, updated_at_ms
                    FROM agent_state WHERE id = 1
                    "#,
                    [],
                    |row| {
                        let signal_str: String = row.get(2)?;
                        let updated: i64 = row.get(5)?;
                        Ok(PersistedAgentState {
                            agent_name: row.get(0)?,
                            safety_state: row.get(1)?,
                            control_signal: ControlSignal::parse(&signal_str),
                            current_goal_id: row.get(3)?,
                            last_observation_json: row.get(4)?,
                            updated_at_ms: updated.max(0) as u64,
                        })
                    },
                )
                .optional()?;
            Ok(row)
        })
        .await
    }

    /// Write an operator control signal (`pause` / `resume` / `stop`) for the running agent.
    pub async fn set_control_signal(&self, agent_name: &str, signal: ControlSignal) -> Result<()> {
        let agent_name = agent_name.to_owned();
        let sig = signal.as_str().to_owned();
        let now = current_unix_ms() as i64;
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO agent_state (id, agent_name, safety_state, control_signal, updated_at_ms)
                VALUES (1, ?1, 'caution', ?2, ?3)
                ON CONFLICT(id) DO UPDATE SET
                    control_signal = excluded.control_signal,
                    updated_at_ms = excluded.updated_at_ms
                "#,
                params![agent_name, sig, now],
            )?;
            Ok(())
        })
        .await
    }

    /// Atomically read and clear the pending operator control signal.
    pub async fn take_control_signal(&self) -> Result<ControlSignal> {
        self.with_conn(|conn| {
            let tx = conn.transaction()?;
            let current: Option<String> = tx
                .query_row(
                    "SELECT control_signal FROM agent_state WHERE id = 1",
                    [],
                    |r| r.get(0),
                )
                .optional()?;
            let signal = current
                .as_deref()
                .map(ControlSignal::parse)
                .unwrap_or(ControlSignal::None);
            if signal != ControlSignal::None {
                tx.execute(
                    "UPDATE agent_state SET control_signal = 'none' WHERE id = 1",
                    [],
                )?;
            }
            tx.commit()?;
            Ok(signal)
        })
        .await
    }

    pub async fn upsert_goal(&self, goal: &GoalRecord) -> Result<()> {
        let g = goal.clone();
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO goals (goal_id, parent_goal_id, kind, title, description, status, priority, created_at_ms, updated_at_ms)
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
                ON CONFLICT(goal_id) DO UPDATE SET
                    parent_goal_id = excluded.parent_goal_id,
                    kind = excluded.kind,
                    title = excluded.title,
                    description = excluded.description,
                    status = excluded.status,
                    priority = excluded.priority,
                    updated_at_ms = excluded.updated_at_ms
                "#,
                params![
                    g.goal_id,
                    g.parent_goal_id,
                    g.kind.as_str(),
                    g.title,
                    g.description,
                    g.status.as_str(),
                    g.priority,
                    g.created_at_ms as i64,
                    g.updated_at_ms as i64,
                ],
            )?;
            Ok(())
        })
        .await
    }

    pub async fn update_goal_status(&self, goal_id: &str, status: GoalStatus) -> Result<()> {
        let goal_id = goal_id.to_owned();
        let status_str = status.as_str().to_owned();
        let now = current_unix_ms() as i64;
        self.with_conn(move |conn| {
            conn.execute(
                "UPDATE goals SET status = ?1, updated_at_ms = ?2 WHERE goal_id = ?3",
                params![status_str, now, goal_id],
            )?;
            Ok(())
        })
        .await
    }

    pub async fn list_goals(&self, active_only: bool, limit: usize) -> Result<Vec<GoalRecord>> {
        self.with_conn(move |conn| {
            let sql = if active_only {
                "SELECT goal_id, parent_goal_id, kind, title, description, status, priority, created_at_ms, updated_at_ms FROM goals WHERE status = 'active' ORDER BY priority DESC, created_at_ms ASC LIMIT ?1"
            } else {
                "SELECT goal_id, parent_goal_id, kind, title, description, status, priority, created_at_ms, updated_at_ms FROM goals ORDER BY updated_at_ms DESC LIMIT ?1"
            };
            let mut stmt = conn.prepare(sql)?;
            let rows = stmt.query_map(params![limit as i64], |row| {
                let kind_s: String = row.get(2)?;
                let status_s: String = row.get(5)?;
                let created: i64 = row.get(7)?;
                let updated: i64 = row.get(8)?;
                Ok(GoalRecord {
                    goal_id: row.get(0)?,
                    parent_goal_id: row.get(1)?,
                    kind: GoalKind::parse(&kind_s),
                    title: row.get(3)?,
                    description: row.get(4)?,
                    status: GoalStatus::parse(&status_s),
                    priority: row.get(6)?,
                    created_at_ms: created.max(0) as u64,
                    updated_at_ms: updated.max(0) as u64,
                })
            })?;
            let mut out = Vec::new();
            for item in rows {
                out.push(item?);
            }
            Ok(out)
        })
        .await
    }
}
