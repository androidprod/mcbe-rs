//! End-to-end integration test suite covering all 9 required test categories:
//! 1. Minecraft Connection Test
//! 2. Observation Test
//! 3. Action Test
//! 4. Safety Test
//! 5. Timeout Test
//! 6. LLM Failure Test
//! 7. Memory Persistence Test
//! 8. Goal Management Test
//! 9. Long Run Test

use futures_util::{SinkExt, StreamExt};
use mcbe_rs_ai::config::{AgentMode, LlmSettings, SecretToken, Settings, System0Settings};
use mcbe_rs_ai::memory::{ControlSignal, MemoryDb};
use mcbe_rs_ai::minecraft::{
    ActionExecutor, ActionStatus, ActionType, AgentAction, ConnectionState, MinecraftAdapter,
    ObservationCollector, ObserveOptions, WsAdapterConfig, WsMinecraftAdapter, current_unix_ms,
};
use mcbe_rs_ai::protocol::AdapterError;
use mcbe_rs_ai::runtime::Orchestrator;
use mcbe_rs_ai::skills::SkillRegistry;
use mcbe_rs_ai::system0::{SafetyContext, SafetyState, System0Guard};
use mcbe_rs_ai::system2::{GoalManager, LlamaCppClient, LlmClient, PlanTrigger, System2Planner};
use serde_json::{Value, json};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::time::Duration;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;
use tokio::sync::watch;
use tokio_tungstenite::accept_hdr_async;
use tokio_tungstenite::tungstenite::Message;
use tokio_tungstenite::tungstenite::handshake::server::{ErrorResponse, Request, Response};
use tokio_tungstenite::tungstenite::http::StatusCode;
use tokio_tungstenite::tungstenite::http::header::AUTHORIZATION;

struct MockMcbeState {
    health: std::sync::Mutex<f32>,
    delay_walk_ms: AtomicUsize,
    cancel_count: AtomicUsize,
    walk_count: AtomicUsize,
    drop_next_request: AtomicBool,
}

impl Default for MockMcbeState {
    fn default() -> Self {
        Self {
            health: std::sync::Mutex::new(20.0),
            delay_walk_ms: AtomicUsize::new(0),
            cancel_count: AtomicUsize::new(0),
            walk_count: AtomicUsize::new(0),
            drop_next_request: AtomicBool::new(false),
        }
    }
}

async fn spawn_mock_mcbe_api(
    expected_token: Option<&'static str>,
    state: Arc<MockMcbeState>,
) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();

    tokio::spawn(async move {
        while let Ok((tcp, _)) = listener.accept().await {
            let st = state.clone();
            tokio::spawn(async move {
                #[allow(clippy::result_large_err)]
                let callback = |req: &Request, resp: Response| -> Result<Response, ErrorResponse> {
                    if let Some(expected) = expected_token {
                        let expected_header = format!("Bearer {expected}");
                        let actual = req
                            .headers()
                            .get(AUTHORIZATION)
                            .and_then(|v| v.to_str().ok());
                        if actual != Some(expected_header.as_str()) {
                            let mut err = ErrorResponse::new(Some("unauthorized".to_owned()));
                            *err.status_mut() = StatusCode::UNAUTHORIZED;
                            return Err(err);
                        }
                    }
                    Ok(resp)
                };
                let Ok(mut ws) = accept_hdr_async(tcp, callback).await else {
                    return;
                };
                while let Some(Ok(Message::Text(txt))) = ws.next().await {
                    if st.drop_next_request.swap(false, Ordering::SeqCst) {
                        let _ = ws.close(None).await;
                        return;
                    }
                    let req: Value = serde_json::from_str(&txt).unwrap();
                    let id = req["id"].as_str().unwrap_or("no-id");
                    let op = req["op"].as_str().unwrap_or("");
                    let reply = match op {
                        "ping" => json!({"id": id, "result": {"pong": true}}),
                        "observation" => {
                            let hp = *st.health.lock().unwrap();
                            json!({
                                "id": id,
                                "result": {
                                    "connected": true,
                                    "phase": "Initialized",
                                    "respawning": false,
                                    "loaded_sub_chunks": 64,
                                    "predicted_feet": [10.0, 64.0, 10.0],
                                    "server_eye": [10.0, 65.62, 10.0],
                                    "rotation": [0.0, 90.0],
                                    "on_ground": true,
                                    "dimension": 0,
                                    "game_mode": "survival",
                                    "vitals": {
                                        "health": hp,
                                        "max_health": 20.0,
                                        "hunger": 20.0
                                    },
                                    "actors": []
                                }
                            })
                        }
                        "raycast" => json!({
                            "id": id,
                            "result": {
                                "kind": "block",
                                "position": [10, 64, 12],
                                "face": 2,
                                "click": [0.5, 0.5, 0.0],
                                "distance": 2.0,
                                "runtime_id": 100,
                                "name": "minecraft:grass_block"
                            }
                        }),
                        "get_nearby_blocks" => json!({
                            "id": id,
                            "result": {
                                "center": [10, 64, 10],
                                "radius": 6,
                                "count": 1,
                                "truncated": false,
                                "blocks": [
                                    {
                                        "position": [10, 63, 10],
                                        "runtime_id": 100,
                                        "name": "minecraft:grass_block",
                                        "collision": "solid",
                                        "distance": 1.0,
                                        "visible": true,
                                        "mineable": true,
                                        "face": 1,
                                        "break_seconds": 0.9
                                    }
                                ]
                            }
                        }),
                        "walk" | "walk_x" => {
                            st.walk_count.fetch_add(1, Ordering::SeqCst);
                            let delay = st.delay_walk_ms.load(Ordering::SeqCst);
                            if delay > 0 {
                                tokio::time::sleep(Duration::from_millis(delay as u64)).await;
                            }
                            json!({"id": id, "result": {"accepted": true}})
                        }
                        "cancel_all_actions" | "stop" => {
                            st.cancel_count.fetch_add(1, Ordering::SeqCst);
                            json!({"id": id, "result": {"cancelled": true}})
                        }
                        _ => json!({"id": id, "result": {"accepted": true}}),
                    };
                    if ws.send(Message::Text(reply.to_string().into())).await.is_err() {
                        break;
                    }
                }
            });
        }
    });

    format!("ws://{addr}/ws")
}

/// Minimal local OpenAI-compatible HTTP mock server for `llama.cpp` testing.
async fn spawn_mock_llm_http(status_line: &'static str, body_json: String) -> (String, Arc<AtomicUsize>) {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let calls = Arc::new(AtomicUsize::new(0));
    let calls_bg = calls.clone();

    tokio::spawn(async move {
        while let Ok((mut stream, _)) = listener.accept().await {
            calls_bg.fetch_add(1, Ordering::SeqCst);
            let body = body_json.clone();
            tokio::spawn(async move {
                let mut buf = [0u8; 4096];
                let _ = stream.read(&mut buf).await;
                let resp = format!(
                    "HTTP/1.1 {status_line}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                let _ = stream.write_all(resp.as_bytes()).await;
                let _ = stream.shutdown().await;
            });
        }
    });

    (format!("http://{addr}/v1"), calls)
}

#[tokio::test]
async fn integration_01_minecraft_connection_test() {
    let state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(Some("it-token"), state.clone()).await;

    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: Some(SecretToken::new("it-token").unwrap()),
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });

    adapter.connect().await.unwrap();
    assert!(adapter.ping().await.unwrap());
    assert_eq!(adapter.connection_status().epoch, 1);

    // Force disconnect mid-request -> must fail, never succeed.
    state.drop_next_request.store(true, Ordering::SeqCst);
    let err = adapter.observe_raw().await.unwrap_err();
    assert!(matches!(err, AdapterError::Disconnected(_)));
    assert_eq!(adapter.connection_status().state, ConnectionState::Disconnected);

    // Reconnect increments epoch and restores communication.
    adapter.reconnect().await.unwrap();
    assert_eq!(adapter.connection_status().epoch, 2);
    assert!(adapter.ping().await.unwrap());
}

#[tokio::test]
async fn integration_02_observation_test() {
    let state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, state).await;
    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: None,
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });
    adapter.connect().await.unwrap();

    let obs = ObservationCollector::collect(
        &adapter,
        &ObserveOptions {
            include_raycast: true,
            include_nearby_blocks: true,
            ..ObserveOptions::default()
        },
    )
    .await
    .unwrap();

    assert!(obs.world.connected);
    assert_eq!(obs.world.game_mode.as_deref(), Some("survival"));
    assert!(obs.inventory.is_none()); // Not fabricated when omitted by server
    assert!(obs.crosshair.is_some());
    assert!(obs.voxels.is_some());
    assert!(obs.is_fresh(current_unix_ms(), 5000, adapter.connection_status().epoch));
}

#[tokio::test]
async fn integration_03_action_test() {
    let state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, state.clone()).await;
    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: None,
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });
    adapter.connect().await.unwrap();

    let obs = ObservationCollector::collect(&adapter, &ObserveOptions::default())
        .await
        .unwrap();
    let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
    let conn = adapter.connection_status();
    guard.evaluate(Some(&obs), &conn, current_unix_ms(), 5000);

    let executor = ActionExecutor::new();
    let ctx = SafetyContext {
        obs: Some(&obs),
        conn: &conn,
        now_ms: current_unix_ms(),
        max_obs_age_ms: 5000,
    };

    let verified = guard
        .verify_action(
            AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 500),
            ctx,
        )
        .unwrap();
    let res = executor.execute_verified(verified, &adapter).await;
    assert_eq!(res.status, ActionStatus::Completed);
    assert_eq!(state.walk_count.load(Ordering::SeqCst), 1);
}

#[tokio::test]
async fn integration_04_safety_test() {
    let state = Arc::new(MockMcbeState::default());
    *state.health.lock().unwrap() = 3.0; // Critical health
    let ws_url = spawn_mock_mcbe_api(None, state).await;
    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: None,
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });
    adapter.connect().await.unwrap();

    let obs = ObservationCollector::collect(&adapter, &ObserveOptions::default())
        .await
        .unwrap();
    let conn = adapter.connection_status();
    let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
    let report = guard.evaluate(Some(&obs), &conn, current_unix_ms(), 5000);
    assert_eq!(report.state, SafetyState::Emergency);

    let ctx = SafetyContext {
        obs: Some(&obs),
        conn: &conn,
        now_ms: current_unix_ms(),
        max_obs_age_ms: 5000,
    };
    assert!(guard
        .verify_action(
            AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 500),
            ctx
        )
        .is_err());
    assert!(guard
        .verify_named_action("execute_command", json!({"command": "/tp 0 100 0"}), 500, ctx)
        .is_err());
    assert!(guard
        .verify_named_action("take_creative_item", json!({"item": "diamond"}), 500, ctx)
        .is_err());
    assert!(guard
        .verify_named_action("clear_account", json!({}), 500, ctx)
        .is_err());
}

#[tokio::test]
async fn integration_05_timeout_test() {
    let state = Arc::new(MockMcbeState::default());
    state.delay_walk_ms.store(350, Ordering::SeqCst);
    let ws_url = spawn_mock_mcbe_api(None, state.clone()).await;
    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: None,
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });
    adapter.connect().await.unwrap();

    let obs = ObservationCollector::collect(&adapter, &ObserveOptions::default())
        .await
        .unwrap();
    let conn = adapter.connection_status();
    let mut guard = System0Guard::new(System0Settings::default(), AgentMode::Autonomous);
    guard.evaluate(Some(&obs), &conn, current_unix_ms(), 5000);

    let verified = guard
        .verify_action(
            AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 100),
            SafetyContext {
                obs: Some(&obs),
                conn: &conn,
                now_ms: current_unix_ms(),
                max_obs_age_ms: 5000,
            },
        )
        .unwrap();

    let executor = ActionExecutor::new();
    let res = executor.execute_verified(verified, &adapter).await;
    assert_eq!(res.status, ActionStatus::Timeout);
    assert!(res.requires_reobservation);
    assert!(state.cancel_count.load(Ordering::SeqCst) >= 1);

    // Adapter now requires re-observation; mutating actions must be rejected until re-observed.
    let post_conn = adapter.connection_status();
    assert!(post_conn.needs_reobservation);
    assert!(guard
        .verify_action(
            AgentAction::new(ActionType::WalkZ, json!({"distance": 1.0}), 200),
            SafetyContext {
                obs: Some(&obs),
                conn: &post_conn,
                now_ms: current_unix_ms(),
                max_obs_age_ms: 5000,
            },
        )
        .is_err());
}

#[tokio::test]
async fn integration_06_llm_failure_test() {
    let mc_state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, mc_state).await;
    let (llm_url, llm_calls) = spawn_mock_llm_http(
        "500 Internal Server Error",
        r#"{"error":"llama.cpp overloaded"}"#.to_owned(),
    )
    .await;

    let mut settings = Settings::default();
    settings.minecraft.api_url = ws_url;
    settings.llm.base_url = llm_url;
    settings.agent.tick_interval_ms = 50;
    settings.agent.observation_interval_ms = 100;

    let memory = MemoryDb::open_in_memory().await.unwrap();
    let adapter = Arc::new(WsMinecraftAdapter::new(
        WsAdapterConfig::from_settings(&settings.minecraft).unwrap(),
    ));
    let llm_client: Arc<dyn LlmClient> = Arc::new(LlamaCppClient::new(&settings.llm).unwrap());
    let mut orchestrator = Orchestrator::new(settings, adapter, memory.clone(), llm_client);

    let (_tx, rx) = watch::channel(false);
    let summary = orchestrator.run(Some(4), rx).await.unwrap();

    // LLM failed, yet System 1 continued executing safely!
    assert_eq!(summary.ticks_executed, 4);
    assert!(summary.actions_executed >= 4);
    assert_eq!(summary.llm_plans_applied, 0);
    assert!(llm_calls.load(Ordering::SeqCst) >= 1);

    let mem_summary = memory.summary().await.unwrap();
    assert!(mem_summary.llm_runs_total >= 1);
    assert!(mem_summary.goals_active >= 1); // Fallback survival goal created
}

#[tokio::test]
async fn integration_07_memory_persistence_test() {
    let dir = std::env::temp_dir().join(format!("mcbe-ai-it-mem-{}", uuid::Uuid::new_v4()));
    let db_path = dir.join("memory.db");
    let mc_state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, mc_state.clone()).await;

    // Pre-seed an incomplete running action before startup to simulate crash recovery.
    {
        let db = MemoryDb::open(&db_path).await.unwrap();
        let crashed_action = AgentAction::new(ActionType::WalkZ, json!({"distance": 2.0}), 500);
        db.record_action_started(&crashed_action, None, None)
            .await
            .unwrap();
    }

    let mut settings = Settings::default();
    settings.minecraft.api_url = ws_url;
    settings.llm.enabled = false;
    settings.agent.mode = AgentMode::ReadOnly;
    settings.agent.tick_interval_ms = 50;
    settings.agent.observation_interval_ms = 100;

    let memory = MemoryDb::open(&db_path).await.unwrap();
    let adapter = Arc::new(WsMinecraftAdapter::new(
        WsAdapterConfig::from_settings(&settings.minecraft).unwrap(),
    ));
    let llm_client: Arc<dyn LlmClient> = Arc::new(LlamaCppClient::new(&settings.llm).unwrap());
    let mut orchestrator = Orchestrator::new(settings, adapter, memory.clone(), llm_client);

    let (_tx, rx) = watch::channel(false);
    let summary = orchestrator.run(Some(2), rx).await.unwrap();

    assert_eq!(summary.recovery.interrupted_actions_count, 1);
    // The crashed walk_z action was NEVER blindly re-executed.
    assert_eq!(mc_state.walk_count.load(Ordering::SeqCst), 0);

    let logs = memory.recent_action_logs(20).await.unwrap();
    assert!(logs.iter().any(|l| l.status == "interrupted" && l.action_type == "walk_z"));

    let _ = std::fs::remove_dir_all(&dir);
}

#[tokio::test]
async fn integration_08_goal_management_test() {
    let plan_content = json!({
        "analysis": "Initial survival area is safe and flat.",
        "long_term_goal": "Establish safe survival base",
        "short_term_goal": "Scan nearby environment for resources",
        "recommended_skill": "observe_area",
        "skill_parameters": {"radius": 6, "height": 8},
        "goal_status": "in_progress"
    })
    .to_string();
    let http_body = json!({
        "choices": [{ "message": { "content": plan_content } }]
    })
    .to_string();
    let (llm_url, calls) = spawn_mock_llm_http("200 OK", http_body).await;

    let llm_settings = LlmSettings {
        base_url: llm_url,
        ..LlmSettings::default()
    };
    let client: Arc<dyn LlmClient> = Arc::new(LlamaCppClient::new(&llm_settings).unwrap());
    let memory = MemoryDb::open_in_memory().await.unwrap();
    let registry = SkillRegistry::with_defaults();
    let mut planner = System2Planner::new(client, true, 5_000);
    let mut goals = GoalManager::new();

    let mc_state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, mc_state).await;
    let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
        api_url: ws_url,
        auth_token: None,
        auto_reconnect: false,
        reconnect_interval: Duration::from_millis(50),
        connect_timeout: Duration::from_secs(2),
    });
    adapter.connect().await.unwrap();
    let obs = ObservationCollector::collect(&adapter, &ObserveOptions::default())
        .await
        .unwrap();

    let plan = planner
        .plan(
            PlanTrigger::Startup,
            &obs,
            SafetyState::Normal,
            None,
            &registry,
            &memory,
        )
        .await
        .expect("valid LLM plan must be accepted");

    let active = goals.apply_plan(&plan, &memory).await.unwrap();
    assert_eq!(active.title, "Scan nearby environment for resources");
    assert_eq!(
        goals.long_term().unwrap().title,
        "Establish safe survival base"
    );

    // Rate limiter prevents per-frame LLM invocation immediately after startup.
    let second = planner
        .plan(
            PlanTrigger::Stagnation,
            &obs,
            SafetyState::Normal,
            goals.short_term(),
            &registry,
            &memory,
        )
        .await;
    assert!(second.is_none());
    assert_eq!(calls.load(Ordering::SeqCst), 1);

    // Persisted goals survive GoalManager reload.
    let mut reloaded = GoalManager::new();
    reloaded.restore_from_memory(&memory).await.unwrap();
    assert_eq!(
        reloaded.short_term().unwrap().title,
        "Scan nearby environment for resources"
    );
}

#[tokio::test]
async fn integration_09_long_run_test() {
    let plan_content = json!({
        "analysis": "Environment nominal for continuous autonomous run.",
        "long_term_goal": "Explore safely",
        "short_term_goal": "Observe and explore nearby",
        "recommended_skill": "observe_area",
        "skill_parameters": {"radius": 6},
        "goal_status": "in_progress"
    })
    .to_string();
    let http_body = json!({
        "choices": [{ "message": { "content": plan_content } }]
    })
    .to_string();
    let (llm_url, _) = spawn_mock_llm_http("200 OK", http_body).await;

    let mc_state = Arc::new(MockMcbeState::default());
    let ws_url = spawn_mock_mcbe_api(None, mc_state).await;

    let mut settings = Settings::default();
    settings.minecraft.api_url = ws_url;
    settings.llm.base_url = llm_url;
    settings.agent.tick_interval_ms = 50;
    settings.agent.observation_interval_ms = 100;
    settings.memory.checkpoint_interval_seconds = 1;
    settings.system2.reflection_interval_seconds = 10;

    let memory = MemoryDb::open_in_memory().await.unwrap();
    let adapter = Arc::new(WsMinecraftAdapter::new(
        WsAdapterConfig::from_settings(&settings.minecraft).unwrap(),
    ));
    let llm_client: Arc<dyn LlmClient> = Arc::new(LlamaCppClient::new(&settings.llm).unwrap());
    let mut orchestrator = Orchestrator::new(settings, adapter, memory.clone(), llm_client);

    // Queue a Pause then Resume mid-run via SQLite control signals, and run 12 ticks.
    let mem_ctl = memory.clone();
    tokio::spawn(async move {
        tokio::time::sleep(Duration::from_millis(120)).await;
        let _ = mem_ctl
            .set_control_signal("bedrock-ai", ControlSignal::Pause)
            .await;
        tokio::time::sleep(Duration::from_millis(120)).await;
        let _ = mem_ctl
            .set_control_signal("bedrock-ai", ControlSignal::Resume)
            .await;
    });

    let (_tx, rx) = watch::channel(false);
    let summary = orchestrator.run(Some(12), rx).await.unwrap();

    assert_eq!(summary.ticks_executed, 12);
    assert!(summary.observations_collected >= 3);
    assert!(summary.actions_executed >= 6);
    assert!(summary.llm_plans_applied >= 1);

    let mem_summary = memory.summary().await.unwrap();
    assert_eq!(mem_summary.episodes_total, 1);
    assert!(mem_summary.action_logs_total >= 6);
}
