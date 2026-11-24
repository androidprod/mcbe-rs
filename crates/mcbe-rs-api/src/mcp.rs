//! MCP 2025-03-26 stdio frontend for the running loopback API.

use anyhow::{Result, ensure};
use serde_json::{Value, json};
use std::net::SocketAddr;
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader};

const VERSION: &str = "2025-03-26";
const TOOLS: &[(&str, &str)] = &[
    ("status", "Read the bot's session and movement state."),
    ("connect", "Log in to the configured Bedrock server."),
    ("disconnect", "Close the current bot session."),
    (
        "walk",
        "Request a short walk along world Z (signed blocks).",
    ),
    ("stop", "Cancel the current walk."),
    (
        "walk_x",
        "Walk east (positive) or west (negative) in blocks.",
    ),
    ("look", "Set absolute Bedrock pitch and yaw in degrees."),
    (
        "jump",
        "Request a single jump while standing on the ground.",
    ),
    (
        "set_auto_jump",
        "Enable or disable auto-jump when walking into a solid block.",
    ),
    ("chat", "Send a plain chat message after initialization."),
];

fn tool_list() -> Value {
    let tools: Vec<_> = TOOLS
        .iter()
        .map(|(name, description)| {
            let (props, required) = match *name {
                "walk" | "walk_x" => (
                    json!({"distance":{"type":"number","minimum":-8,"maximum":8}}),
                    json!(["distance"]),
                ),
                "set_auto_jump" => (
                    json!({"enabled":{"type":"boolean"}}),
                    json!(["enabled"]),
                ),
                "chat" => (
                    json!({"text":{"type":"string","minLength":1}}),
                    json!(["text"]),
                ),
                "look" => (json!({"pitch":{"type":"number","minimum":-90,"maximum":90},"yaw":{"type":"number"}}),json!(["pitch","yaw"])),
                _ => (json!({}), json!([])),
            };
            json!({"name":name,"description":description,"inputSchema":{
            "type":"object","properties":props,"required":required,"additionalProperties":false}})
        })
        .collect();
    json!({"tools":tools})
}

fn error(id: &Value, code: i32, message: &str) -> Value {
    json!({"jsonrpc":"2.0","id":id,"error":{"code":code,"message":message}})
}

struct Bridge {
    client: reqwest::Client,
    endpoint: String,
    token: String,
    initialized: bool,
}

impl Bridge {
    async fn handle(&mut self, request: Value) -> Option<Value> {
        let id = &request["id"];
        let method = request["method"].as_str();
        if request["jsonrpc"] != "2.0" || method.is_none() {
            return Some(error(&Value::Null, -32600, "invalid JSON-RPC request"));
        }
        let _ = request.get("id")?;
        if !(id.is_string() || id.is_i64() || id.is_u64()) {
            return Some(error(&Value::Null, -32600, "invalid request id"));
        }
        let result = match method.unwrap_or_default() {
            "initialize" => {
                if !request["params"]["protocolVersion"].is_string() {
                    return Some(error(id, -32602, "protocolVersion required"));
                }
                self.initialized = true;
                json!({"protocolVersion":VERSION,"capabilities":{"tools":{}},
                    "serverInfo":{"name":"mcbe-rs-api","version":env!("CARGO_PKG_VERSION")}})
            }
            "ping" => json!({}),
            _ if !self.initialized => return Some(error(id, -32002, "initialize first")),
            "tools/list" => tool_list(),
            "tools/call" => {
                let params = &request["params"];
                let Some(name) = params["name"]
                    .as_str()
                    .filter(|n| TOOLS.iter().any(|(t, _)| t == n))
                else {
                    return Some(error(id, -32602, "unknown tool"));
                };
                let mut args = match params.get("arguments") {
                    None => serde_json::Map::new(),
                    Some(Value::Object(args)) if !args.contains_key("op") => args.clone(),
                    _ => return Some(error(id, -32602, "invalid tool arguments")),
                };
                args.insert("op".into(), json!(name));
                let cmd = Value::Object(args);
                if serde_json::from_value::<super::Command>(cmd.clone()).is_err()
                    || cmd.as_object().unwrap().len()
                        != if name == "look" {
                            3
                        } else if matches!(name, "chat" | "walk" | "walk_x" | "set_auto_jump") {
                            2
                        } else {
                            1
                        }
                {
                    return Some(error(id, -32602, "invalid tool arguments"));
                }
                let call: Result<(bool, String)> = async {
                    let res = self
                        .client
                        .post(&self.endpoint)
                        .bearer_auth(&self.token)
                        .json(&cmd)
                        .send()
                        .await?;
                    let failed = !res.status().is_success();
                    let status = res.status();
                    let value = res
                        .json::<Value>()
                        .await
                        .unwrap_or_else(|_| json!({"error":status.to_string()}));
                    Ok((failed, value.to_string()))
                }
                .await;
                let (failed, text) =
                    call.unwrap_or_else(|_| (true, "API service unavailable".into()));
                json!({"isError":failed,"content":[{"type":"text","text":text}]})
            }
            _ => return Some(error(id, -32601, "unknown method")),
        };
        Some(json!({"jsonrpc":"2.0","id":id,"result":result}))
    }
}

/// Proxy line-delimited MCP messages without starting a second bot or writing logs to stdout.
pub async fn stdio(address: SocketAddr, token: String) -> Result<()> {
    ensure!(address.ip().is_loopback(), "MCP endpoint must be local");
    let mut bridge = Bridge {
        client: reqwest::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(std::time::Duration::from_secs(120))
            .build()?,
        endpoint: format!("http://{address}/command"),
        token,
        initialized: false,
    };
    let mut input = BufReader::new(tokio::io::stdin());
    let mut output = tokio::io::stdout();
    let mut line = Vec::new();
    loop {
        line.clear();
        if (&mut input)
            .take(65537)
            .read_until(b'\n', &mut line)
            .await?
            == 0
        {
            return Ok(());
        }
        ensure!(line.len() <= 65536, "MCP message too large");
        let reply = match serde_json::from_slice(&line) {
            Ok(value) => bridge.handle(value).await,
            Err(_) => Some(error(&Value::Null, -32700, "parse error")),
        };
        if let Some(reply) = reply {
            output.write_all(reply.to_string().as_bytes()).await?;
            output.write_all(b"\n").await?;
            output.flush().await?;
        }
    }
}
