//! The wire schema and compatibility policy shared by all frontends.

use bedrock::protocol::{ProtoVersion, V2225};
use std::fmt;

/// The only packet schema currently implemented by this client.
pub type Protocol = V2225;

/// Default game version declared by the selected wire schema.
pub const GAME_VERSION: &str = Protocol::GAME_VERSION;
/// Protocol number declared by the selected wire schema.
pub const PROTOCOL_VERSION: u32 = Protocol::PROTOCOL_VERSION;

/// A server advertises a protocol other than the one compiled into the client.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct UnsupportedProtocol {
    /// Protocol advertised by the server.
    pub server: u32,
    /// Protocol implemented by this client.
    pub supported: u32,
}

impl fmt::Display for UnsupportedProtocol {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "server uses protocol {}, but this client supports {}",
            self.server, self.supported
        )
    }
}

impl std::error::Error for UnsupportedProtocol {}

/// Check an advertised protocol before authentication or connection.
///
/// Matching protocol numbers do not prove full gameplay compatibility.
/// The server's game-version string may still be needed for service requests.
///
/// # Errors
///
/// Returns [`UnsupportedProtocol`] if the server needs a different wire schema.
pub fn check_protocol(server: u32) -> Result<(), UnsupportedProtocol> {
    if server == PROTOCOL_VERSION {
        Ok(())
    } else {
        Err(UnsupportedProtocol {
            server,
            supported: PROTOCOL_VERSION,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn selected_schema_is_accepted() {
        assert_eq!(check_protocol(PROTOCOL_VERSION), Ok(()));
    }

    #[test]
    fn other_schemas_are_rejected_with_both_versions() {
        for server in [0, PROTOCOL_VERSION - 1, PROTOCOL_VERSION + 1, u32::MAX] {
            let error = check_protocol(server).unwrap_err();
            assert_eq!(error.server, server);
            assert_eq!(error.supported, PROTOCOL_VERSION);
            assert!(error.to_string().contains(&server.to_string()));
        }
    }
}
