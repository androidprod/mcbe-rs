//! One session owner shared by HTTP, WebSocket and MCP frontends.

pub mod binary;
pub mod mcp;
pub mod web;

pub use mcbe_rs_runtime::{ConnectTarget, Controller, Failure, Login};
pub use mcbe_rs_types::command::Command;
