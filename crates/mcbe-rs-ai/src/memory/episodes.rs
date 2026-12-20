//! Episode, action log, LLM run persistence, and restart recovery helpers.

use crate::memory::MemoryDb;
use crate::minecraft::action::{ActionResult, AgentAction};
use crate::minecraft::observation::current_unix_ms;
use anyhow::Result;
use rusqlite::params;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct EpisodeRecord {
    pub episode_id: String,
    pub goal_id: Option<String>,
    pub started_at_ms: u64,
    pub ended_at_ms: Option<u64>,
    pub outcome: Option<String>,
    pub summary: Option<String>,
    pub reflection_json: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ActionLogRecord {
    pub action_id: String,
    pub episode_id: Option<String>,
    pub goal_id: Option<String>,
    pub action_type: String,
    pub parameters_json: String,
    pub status: String,
    pub started_at_ms: u64,
    pub finished_at_ms: Option<u64>,
    pub duration_ms: u64,
    pub output_json: Option<String>,
    pub error: Option<String>,
    pub requires_reobservation: bool,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct LlmRunRecord {
    pub run_id: String,
    pub trigger: String,
    pub model: String,
    pub prompt_summary: String,
    pub raw_response: Option<String>,
    pub parsed_json: Option<String>,
    pub success: bool,
    pub error: Option<String>,
    pub duration_ms: u64,
    pub created_at_ms: u64,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct MemorySummary {
    pub goals_total: u64,
    pub goals_active: u64,
    pub episodes_total: u64,
    pub action_logs_total: u64,
    pub llm_runs_total: u64,
}

impl MemoryDb {
    pub async fn start_episode(&self, episode: &EpisodeRecord) -> Result<()> {
        let ep = episode.clone();
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO episodes (episode_id, goal_id, started_at_ms, ended_at_ms, outcome, summary, reflection_json)
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
                "#,
                params![
                    ep.episode_id,
                    ep.goal_id,
                    ep.started_at_ms as i64,
                    ep.ended_at_ms.map(|v| v as i64),
                    ep.outcome,
                    ep.summary,
                    ep.reflection_json,
                ],
            )?;
            Ok(())
        })
        .await
    }

    pub async fn finish_episode(
        &self,
        episode_id: &str,
        outcome: &str,
        summary: &str,
        reflection_json: Option<&str>,
    ) -> Result<()> {
        let episode_id = episode_id.to_owned();
        let outcome = outcome.to_owned();
        let summary = summary.to_owned();
        let reflection_json = reflection_json.map(str::to_owned);
        let now = current_unix_ms() as i64;
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                UPDATE episodes
                SET ended_at_ms = ?1, outcome = ?2, summary = ?3, reflection_json = ?4
                WHERE episode_id = ?5
                "#,
                params![now, outcome, summary, reflection_json, episode_id],
            )?;
            Ok(())
        })
        .await
    }

    /// Persist an action before execution (`status = 'running'`).
    pub async fn record_action_started(
        &self,
        action: &AgentAction,
        episode_id: Option<&str>,
        goal_id: Option<&str>,
    ) -> Result<()> {
        let action_id = action.action_id.clone();
        let episode_id = episode_id.map(str::to_owned);
        let goal_id = goal_id.map(str::to_owned);
        let action_type = action.action_type.as_str().to_owned();
        let params_json = serde_json::to_string(&action.parameters)?;
        let started_at_ms = current_unix_ms() as i64;
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO action_logs (action_id, episode_id, goal_id, action_type, parameters_json, status, started_at_ms)
                VALUES (?1, ?2, ?3, ?4, ?5, 'running', ?6)
                ON CONFLICT(action_id) DO UPDATE SET status = 'running'
                "#,
                params![action_id, episode_id, goal_id, action_type, params_json, started_at_ms],
            )?;
            Ok(())
        })
        .await
    }

    /// Persist the final outcome of an action (inserts if not already logged at start).
    pub async fn record_action_result(
        &self,
        result: &ActionResult,
        episode_id: Option<&str>,
        goal_id: Option<&str>,
    ) -> Result<()> {
        let r = result.clone();
        let episode_id = episode_id.map(str::to_owned);
        let goal_id = goal_id.map(str::to_owned);
        let params_json = serde_json::to_string(&r.parameters)?;
        let output_json = r.output.as_ref().map(serde_json::to_string).transpose()?;
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO action_logs (
                    action_id, episode_id, goal_id, action_type, parameters_json, status,
                    started_at_ms, finished_at_ms, duration_ms, output_json, error, requires_reobservation
                )
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
                ON CONFLICT(action_id) DO UPDATE SET
                    status = excluded.status,
                    finished_at_ms = excluded.finished_at_ms,
                    duration_ms = excluded.duration_ms,
                    output_json = excluded.output_json,
                    error = excluded.error,
                    requires_reobservation = excluded.requires_reobservation
                "#,
                params![
                    r.action_id,
                    episode_id,
                    goal_id,
                    r.action_type.as_str(),
                    params_json,
                    r.status.as_str(),
                    r.started_at_ms as i64,
                    r.finished_at_ms as i64,
                    r.duration_ms as i64,
                    output_json,
                    r.error,
                    if r.requires_reobservation { 1 } else { 0 },
                ],
            )?;
            Ok(())
        })
        .await
    }

    /// On restart, find any actions still marked `accepted` or `running`, mark them
    /// `interrupted` with `requires_reobservation = 1`, and return them for audit.
    /// They must NEVER be blindly re-executed.
    pub async fn recover_incomplete_actions(&self) -> Result<Vec<ActionLogRecord>> {
        let now = current_unix_ms() as i64;
        self.with_conn(move |conn| {
            let tx = conn.transaction()?;
            let mut stmt = tx.prepare(
                r#"
                SELECT action_id, episode_id, goal_id, action_type, parameters_json, status,
                       started_at_ms, finished_at_ms, duration_ms, output_json, error, requires_reobservation
                FROM action_logs
                WHERE status IN ('accepted', 'running')
                ORDER BY started_at_ms ASC
                "#,
            )?;
            let rows = stmt.query_map([], |row| {
                let started: i64 = row.get(6)?;
                let finished: Option<i64> = row.get(7)?;
                let dur: i64 = row.get(8)?;
                let reobs: i64 = row.get(11)?;
                Ok(ActionLogRecord {
                    action_id: row.get(0)?,
                    episode_id: row.get(1)?,
                    goal_id: row.get(2)?,
                    action_type: row.get(3)?,
                    parameters_json: row.get(4)?,
                    status: row.get(5)?,
                    started_at_ms: started.max(0) as u64,
                    finished_at_ms: finished.map(|v| v.max(0) as u64),
                    duration_ms: dur.max(0) as u64,
                    output_json: row.get(9)?,
                    error: row.get(10)?,
                    requires_reobservation: reobs != 0,
                })
            })?;
            let mut incomplete = Vec::new();
            for r in rows {
                incomplete.push(r?);
            }
            drop(stmt);

            if !incomplete.is_empty() {
                tx.execute(
                    r#"
                    UPDATE action_logs
                    SET status = 'interrupted',
                        finished_at_ms = ?1,
                        error = COALESCE(error, 'interrupted by process restart; not re-executed'),
                        requires_reobservation = 1
                    WHERE status IN ('accepted', 'running')
                    "#,
                    params![now],
                )?;
            }
            tx.commit()?;
            Ok(incomplete)
        })
        .await
    }

    pub async fn recent_action_logs(&self, limit: usize) -> Result<Vec<ActionLogRecord>> {
        self.with_conn(move |conn| {
            let mut stmt = conn.prepare(
                r#"
                SELECT action_id, episode_id, goal_id, action_type, parameters_json, status,
                       started_at_ms, finished_at_ms, duration_ms, output_json, error, requires_reobservation
                FROM action_logs
                ORDER BY started_at_ms DESC
                LIMIT ?1
                "#,
            )?;
            let rows = stmt.query_map(params![limit as i64], |row| {
                let started: i64 = row.get(6)?;
                let finished: Option<i64> = row.get(7)?;
                let dur: i64 = row.get(8)?;
                let reobs: i64 = row.get(11)?;
                Ok(ActionLogRecord {
                    action_id: row.get(0)?,
                    episode_id: row.get(1)?,
                    goal_id: row.get(2)?,
                    action_type: row.get(3)?,
                    parameters_json: row.get(4)?,
                    status: row.get(5)?,
                    started_at_ms: started.max(0) as u64,
                    finished_at_ms: finished.map(|v| v.max(0) as u64),
                    duration_ms: dur.max(0) as u64,
                    output_json: row.get(9)?,
                    error: row.get(10)?,
                    requires_reobservation: reobs != 0,
                })
            })?;
            let mut out = Vec::new();
            for r in rows {
                out.push(r?);
            }
            Ok(out)
        })
        .await
    }

    pub async fn record_llm_run(&self, run: &LlmRunRecord) -> Result<()> {
        let r = run.clone();
        self.with_conn(move |conn| {
            conn.execute(
                r#"
                INSERT INTO llm_runs (
                    run_id, trigger, model, prompt_summary, raw_response, parsed_json,
                    success, error, duration_ms, created_at_ms
                )
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
                "#,
                params![
                    r.run_id,
                    r.trigger,
                    r.model,
                    r.prompt_summary,
                    r.raw_response,
                    r.parsed_json,
                    if r.success { 1 } else { 0 },
                    r.error,
                    r.duration_ms as i64,
                    r.created_at_ms as i64,
                ],
            )?;
            Ok(())
        })
        .await
    }

    pub async fn summary(&self) -> Result<MemorySummary> {
        self.with_conn(|conn| {
            let goals_total: i64 =
                conn.query_row("SELECT COUNT(*) FROM goals", [], |r| r.get(0))?;
            let goals_active: i64 = conn.query_row(
                "SELECT COUNT(*) FROM goals WHERE status = 'active'",
                [],
                |r| r.get(0),
            )?;
            let episodes_total: i64 =
                conn.query_row("SELECT COUNT(*) FROM episodes", [], |r| r.get(0))?;
            let action_logs_total: i64 =
                conn.query_row("SELECT COUNT(*) FROM action_logs", [], |r| r.get(0))?;
            let llm_runs_total: i64 =
                conn.query_row("SELECT COUNT(*) FROM llm_runs", [], |r| r.get(0))?;
            Ok(MemorySummary {
                goals_total: goals_total.max(0) as u64,
                goals_active: goals_active.max(0) as u64,
                episodes_total: episodes_total.max(0) as u64,
                action_logs_total: action_logs_total.max(0) as u64,
                llm_runs_total: llm_runs_total.max(0) as u64,
            })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::memory::{ControlSignal, GoalKind, GoalRecord, GoalStatus};
    use crate::minecraft::action::{ActionType, AgentAction};
    use crate::system0::SafetyState;
    use serde_json::json;

    #[tokio::test]
    async fn sqlite_wal_persists_state_goals_and_marks_incomplete_actions_interrupted() {
        let dir = std::env::temp_dir().join(format!("mcbe-ai-mem-test-{}", uuid::Uuid::new_v4()));
        let db_path = dir.join("memory.db");

        // Session 1: write state, goal, and an in-flight (running) action.
        {
            let db = MemoryDb::open(&db_path).await.unwrap();
            assert_eq!(db.journal_mode().await.unwrap().to_lowercase(), "wal");

            db.save_agent_state("bedrock-ai", SafetyState::Normal, Some("g1"), None)
                .await
                .unwrap();

            db.upsert_goal(&GoalRecord {
                goal_id: "g1".to_owned(),
                parent_goal_id: None,
                kind: GoalKind::LongTerm,
                title: "Survive first night".to_owned(),
                description: "Observe area and gather basic safety info".to_owned(),
                status: GoalStatus::Active,
                priority: 10,
                created_at_ms: 1000,
                updated_at_ms: 1000,
            })
            .await
            .unwrap();

            let inflight = AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 500);
            db.record_action_started(&inflight, None, Some("g1"))
                .await
                .unwrap();

            db.set_control_signal("bedrock-ai", ControlSignal::Pause)
                .await
                .unwrap();
        }

        // Session 2 (simulated restart): reopen DB, verify state restored and incomplete action interrupted.
        {
            let db = MemoryDb::open(&db_path).await.unwrap();
            let state = db.load_agent_state().await.unwrap().unwrap();
            assert_eq!(state.agent_name, "bedrock-ai");
            assert_eq!(state.current_goal_id.as_deref(), Some("g1"));
            assert_eq!(state.control_signal, ControlSignal::Pause);

            assert_eq!(db.take_control_signal().await.unwrap(), ControlSignal::Pause);
            assert_eq!(db.take_control_signal().await.unwrap(), ControlSignal::None);

            let incomplete = db.recover_incomplete_actions().await.unwrap();
            assert_eq!(incomplete.len(), 1);
            assert_eq!(incomplete[0].action_type, "walk_z");

            // Second recovery call must find 0 incomplete actions (already marked interrupted).
            assert!(db.recover_incomplete_actions().await.unwrap().is_empty());

            let logs = db.recent_action_logs(5).await.unwrap();
            assert_eq!(logs[0].status, "interrupted");
            assert!(logs[0].requires_reobservation);

            let summary = db.summary().await.unwrap();
            assert_eq!(summary.goals_active, 1);
            assert_eq!(summary.action_logs_total, 1);
        }

        let _ = std::fs::remove_dir_all(&dir);
    }
}
