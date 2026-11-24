//! Local HTTP commands and WebSocket request/reply transport.

use super::{Command, Controller};
use axum::{
    Json, Router,
    extract::{
        DefaultBodyLimit, Request, State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::{HeaderMap, StatusCode, header::AUTHORIZATION},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde_json::{Value, json};

pub fn router(controller: Controller, token: String) -> Router {
    Router::new()
        .route("/command", post(command))
        .route("/status", get(status))
        .route("/terrain", get(terrain))
        .route("/block-states/{id}", get(block_state))
        .route("/ws", get(upgrade))
        .layer(DefaultBodyLimit::max(8192))
        .layer(middleware::from_fn_with_state(
            format!("Bearer {token}"),
            authorize,
        ))
        .with_state(controller)
}

async fn block_state(
    axum::extract::Path(id): axum::extract::Path<u32>,
) -> (StatusCode, Json<Value>) {
    let Some(state) = mcbe_rs_core::registry::state(id) else {
        return (
            StatusCode::NOT_FOUND,
            Json(
                json!({"error":"unregistered block hash","registry_size":mcbe_rs_core::registry::state_count()}),
            ),
        );
    };
    (
        StatusCode::OK,
        Json(
            json!({"result":{"id":id,"name":state.name,"properties":state.properties,
        "boxes":mcbe_rs_core::registry::boxes(state.shape)}}),
        ),
    )
}

async fn authorize(
    State(expected): State<String>,
    headers: HeaderMap,
    req: Request,
    next: Next,
) -> Response {
    if headers.get(AUTHORIZATION).map(|h| h.as_bytes()) != Some(expected.as_bytes()) {
        return StatusCode::UNAUTHORIZED.into_response();
    }
    next.run(req).await
}

async fn command(
    State(bot): State<Controller>,
    Json(cmd): Json<Command>,
) -> (StatusCode, Json<Value>) {
    match bot.call(cmd).await {
        Ok(value) => (StatusCode::OK, Json(json!({"result":value}))),
        Err(error) => {
            let status = match error.downcast_ref::<super::Failure>() {
                Some(super::Failure::Input) => StatusCode::UNPROCESSABLE_ENTITY,
                Some(super::Failure::Login) => StatusCode::BAD_GATEWAY,
                Some(super::Failure::Unavailable) => StatusCode::SERVICE_UNAVAILABLE,
                None => StatusCode::CONFLICT,
            };
            (status, Json(json!({"error":format!("{error:#}")})))
        }
    }
}
async fn status(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Status)).await
}
async fn terrain(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Terrain)).await
}
async fn upgrade(ws: WebSocketUpgrade, State(bot): State<Controller>) -> Response {
    ws.max_message_size(1024 * 1024)
        .max_frame_size(1024 * 1024)
        .on_upgrade(move |socket| socket_loop(socket, bot))
}
async fn socket_loop(mut socket: WebSocket, bot: Controller) {
    while let Some(Ok(msg)) = socket.recv().await {
        let response = match msg {
            Message::Text(text) => match serde_json::from_str::<Value>(&text) {
                Ok(mut val) => {
                    let id = val.as_object_mut().and_then(|obj| obj.remove("id"));
                    match serde_json::from_value::<Command>(val) {
                        Ok(cmd) => {
                            let mut res = command(State(bot.clone()), Json(cmd)).await.1.0;
                            if let Some(id) = id
                                && let Some(obj) = res.as_object_mut()
                            {
                                obj.insert("id".to_string(), id);
                            }
                            res
                        }
                        Err(e) => {
                            let mut err = json!({"error": format!("invalid command JSON: {e}")});
                            if let Some(id) = id {
                                err["id"] = id;
                            }
                            err
                        }
                    }
                }
                Err(_) => json!({"error": "invalid command JSON"}),
            },
            Message::Binary(_) => json!({"error": "expected a JSON text frame"}),
            Message::Close(_) => break,
            _ => continue,
        };
        if socket
            .send(Message::Text(response.to_string().into()))
            .await
            .is_err()
        {
            break;
        }
    }
}
