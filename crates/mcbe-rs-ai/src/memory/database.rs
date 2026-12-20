//! Non-blocking SQLite (WAL mode) persistence layer.
//!
//! All database operations run on Tokio's blocking thread pool (`spawn_blocking`)
//! so SQLite I/O never blocks async runtime worker threads.

use anyhow::{Context, Result};
use rusqlite::Connection;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

const SCHEMA_SQL: &str = r#"
CREATE TABLE IF NOT EXISTS agent_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    agent_name TEXT NOT NULL,
    safety_state TEXT NOT NULL,
    control_signal TEXT NOT NULL DEFAULT 'none',
    current_goal_id TEXT,
    last_observation_json TEXT,
    updated_at_ms INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS goals (
    goal_id TEXT PRIMARY KEY,
    parent_goal_id TEXT,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    priority INTEGER NOT NULL DEFAULT 0,
    created_at_ms INTEGER NOT NULL,
    updated_at_ms INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS episodes (
    episode_id TEXT PRIMARY KEY,
    goal_id TEXT,
    started_at_ms INTEGER NOT NULL,
    ended_at_ms INTEGER,
    outcome TEXT,
    summary TEXT,
    reflection_json TEXT
);

CREATE TABLE IF NOT EXISTS action_logs (
    action_id TEXT PRIMARY KEY,
    episode_id TEXT,
    goal_id TEXT,
    action_type TEXT NOT NULL,
    parameters_json TEXT NOT NULL,
    status TEXT NOT NULL,
    started_at_ms INTEGER NOT NULL,
    finished_at_ms INTEGER,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    output_json TEXT,
    error TEXT,
    requires_reobservation INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS llm_runs (
    run_id TEXT PRIMARY KEY,
    trigger TEXT NOT NULL,
    model TEXT NOT NULL,
    prompt_summary TEXT NOT NULL,
    raw_response TEXT,
    parsed_json TEXT,
    success INTEGER NOT NULL,
    error TEXT,
    duration_ms INTEGER NOT NULL,
    created_at_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status, priority DESC);
CREATE INDEX IF NOT EXISTS idx_action_logs_status ON action_logs(status);
CREATE INDEX IF NOT EXISTS idx_action_logs_started ON action_logs(started_at_ms DESC);
CREATE INDEX IF NOT EXISTS idx_llm_runs_created ON llm_runs(created_at_ms DESC);
"#;

/// Async handle to the SQLite WAL memory database.
#[derive(Clone)]
pub struct MemoryDb {
    conn: Arc<Mutex<Connection>>,
    path: Option<PathBuf>,
}

impl MemoryDb {
    /// Open (or create) a SQLite database at `path`, enabling WAL mode and running migrations.
    pub async fn open(path: impl AsRef<Path>) -> Result<Self> {
        let path_buf = path.as_ref().to_path_buf();
        let path_for_open = path_buf.clone();
        let conn = tokio::task::spawn_blocking(move || -> Result<Connection> {
            if let Some(parent) = path_for_open.parent()
                && !parent.as_os_str().is_empty()
            {
                std::fs::create_dir_all(parent).with_context(|| {
                    format!("failed to create memory directory: {}", parent.display())
                })?;
            }
            let conn = Connection::open(&path_for_open).with_context(|| {
                format!("failed to open SQLite database: {}", path_for_open.display())
            })?;
            configure_and_migrate(&conn, true)?;
            Ok(conn)
        })
        .await
        .context("SQLite open task panicked")??;

        Ok(Self {
            conn: Arc::new(Mutex::new(conn)),
            path: Some(path_buf),
        })
    }

    /// Open an isolated in-memory SQLite database (useful for fast unit/integration tests).
    pub async fn open_in_memory() -> Result<Self> {
        let conn = tokio::task::spawn_blocking(|| -> Result<Connection> {
            let conn = Connection::open_in_memory().context("failed to open in-memory SQLite")?;
            configure_and_migrate(&conn, false)?;
            Ok(conn)
        })
        .await
        .context("SQLite in-memory open task panicked")??;

        Ok(Self {
            conn: Arc::new(Mutex::new(conn)),
            path: None,
        })
    }

    pub fn path(&self) -> Option<&Path> {
        self.path.as_deref()
    }

    /// Query the active SQLite journal mode (verifies `wal` on file-backed DBs).
    pub async fn journal_mode(&self) -> Result<String> {
        self.with_conn(|conn| {
            let mode: String = conn.query_row("PRAGMA journal_mode;", [], |row| row.get(0))?;
            Ok(mode)
        })
        .await
    }

    /// Execute a closure against the underlying SQLite connection off the Tokio runtime.
    pub(crate) async fn with_conn<F, T>(&self, f: F) -> Result<T>
    where
        F: FnOnce(&mut Connection) -> Result<T> + Send + 'static,
        T: Send + 'static,
    {
        let conn = self.conn.clone();
        tokio::task::spawn_blocking(move || {
            let mut guard = conn
                .lock()
                .map_err(|_| anyhow::anyhow!("SQLite connection mutex poisoned"))?;
            f(&mut guard)
        })
        .await
        .context("SQLite blocking task panicked")?
    }
}

fn configure_and_migrate(conn: &Connection, enable_wal: bool) -> Result<()> {
    conn.pragma_update(None, "foreign_keys", "ON")?;
    conn.pragma_update(None, "busy_timeout", 5000)?;
    if enable_wal {
        let mode: String = conn.query_row("PRAGMA journal_mode = WAL;", [], |row| row.get(0))?;
        tracing::debug!(journal_mode = %mode, "Configured SQLite journal mode");
        conn.pragma_update(None, "synchronous", "NORMAL")?;
    }
    conn.execute_batch(SCHEMA_SQL)
        .context("failed to apply SQLite schema migrations")?;
    Ok(())
}
