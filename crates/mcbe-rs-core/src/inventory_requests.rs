//! Request correlation primitive for future server-authoritative inventory moves.
//!
//! This does not send packets or synchronize inventory. The caller must obtain
//! and validate a fresh authoritative inventory before ending resynchronization.
//!
//! Mojang's
//! 1.26.60 reference describes each request slot's net ID as an
//! `ItemStackNetIdVariant`, including a variant discriminator:
//! https://mojang.github.io/bedrock-protocol-docs/1.26.60/types/item-stack-request-slot-info/
//! The bedrock-rs V2225 binding uses the V2168 slot type with a fixed
//! little-endian `i32` named `raw_id`. Gophertunnel's 1.26.60 implementation
//! likewise writes a fixed `Int32` for this field:
//! https://github.com/Sandertv/gophertunnel/blob/8c30047d86617a56e1f1871e3a1d47ec4f670d99/minecraft/protocol/item_stack.go
//! This independent implementation supports the field's wire width, but does
//! not establish all variant semantics or end-to-end interoperability. Verify
//! complete requests and recovery against fixtures and an actual server before
//! enabling moves; a codec round trip alone cannot prove interoperability.

/// Tracks at most one request and prevents reuse of IDs within a session.
#[derive(Debug)]
pub struct InventoryRequests {
    next: Option<i32>,
    state: State,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum State {
    Ready,
    Pending(i32),
    TimedOut(i32),
    ResyncRequired,
    Abandoned,
}

/// Why a new request could not be reserved.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ReserveError {
    /// Another request is in flight or the inventory needs resynchronization.
    NotReady,
    /// Every negative odd request ID was already used in this session.
    IdsExhausted,
}

impl Default for InventoryRequests {
    fn default() -> Self {
        Self { next: Some(-1), state: State::Ready }
    }
}

impl InventoryRequests {
    /// Reserve a negative odd ID. Do not reuse this object for a new session.
    pub fn reserve(&mut self) -> Result<i32, ReserveError> {
        if self.state != State::Ready {
            return Err(ReserveError::NotReady);
        }
        let id = self.next.ok_or(ReserveError::IdsExhausted)?;
        self.next = id.checked_sub(2);
        self.state = State::Pending(id);
        Ok(id)
    }

    /// Match a response without trusting it to contain a complete inventory.
    /// Both acceptance and rejection require authoritative reconciliation.
    /// A response after timeout still matches. Returns false for unrelated or
    /// already handled responses.
    pub fn response(&mut self, id: i32) -> bool {
        if self.state != State::Pending(id) && self.state != State::TimedOut(id) {
            return false;
        }
        self.state = State::ResyncRequired;
        true
    }

    /// Mark a sent request uncertain after timeout or transport cancellation.
    /// Reconciliation remains blocked until the matching response arrives;
    /// callers may instead discard the entire session.
    pub fn timeout(&mut self, id: i32) -> bool {
        if self.state != State::Pending(id) {
            return false;
        }
        self.state = State::TimedOut(id);
        true
    }

    /// Whether inventory-dependent operations can proceed.
    pub fn is_ready(&self) -> bool {
        self.state == State::Ready
    }

    /// Preserve the ID sequence across a world reset. A request crossing the
    /// reset boundary cannot be reconciled safely within this session.
    pub(crate) fn world_reset(&mut self) {
        if self.state != State::Ready {
            self.state = State::Abandoned;
        }
    }

    /// Release the guard only after the caller has independently reconciled
    /// the inventory against authoritative server state.
    pub fn reconciled(&mut self) -> bool {
        if self.state != State::ResyncRequired {
            return false;
        }
        self.state = State::Ready;
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::codec::ProtoCodec;
    use bedrock::protocol::v729::types::FullContainerName;
    use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
    use bedrock::protocol::v2225::enums::{ContainerEnumName, ItemStackRequestActionType};
    use crate::Protocol;

    #[test]
    fn place_action_matches_reference_field_encoding() {
        // Based on Gophertunnel 8c30047: action variant and ID, amount,
        // then container, slot and fixed-width little-endian stack ID.
        let slot = |slot, raw_id| ItemStackRequestSlotInfo::<Protocol> {
            container_name: FullContainerName {
                container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                dynamic_id: None,
            },
            slot,
            raw_id,
        };
        let action = ItemStackRequestActionType::<Protocol>::Place {
            amount: 2,
            source: slot(0, 0x01020304),
            destination: slot(9, 0),
        };
        let mut bytes = Vec::new();
        action.serialize(&mut bytes).unwrap();
        assert_eq!(
            bytes,
            [
                1, 1, 2,
                12, 0, 0, 4, 3, 2, 1,
                12, 0, 9, 0, 0, 0, 0,
            ],
        );
    }

    #[test]
    fn mismatched_or_late_response_cannot_release_a_request() {
        let mut requests = InventoryRequests::default();
        let first = requests.reserve().unwrap();
        assert_eq!(first, -1);
        assert!(!requests.response(-3));
        assert_eq!(requests.reserve(), Err(ReserveError::NotReady));
        assert!(requests.response(first));
        assert_eq!(requests.reserve(), Err(ReserveError::NotReady));
        assert!(requests.reconciled());
        let second = requests.reserve().unwrap();
        assert_eq!(second, -3);
        assert!(!requests.response(first));
        assert!(!requests.reconciled());
        assert!(requests.timeout(second));
        assert!(!requests.reconciled());
        assert_eq!(requests.reserve(), Err(ReserveError::NotReady));
        assert!(requests.response(second));
        assert!(requests.reconciled());
        assert_eq!(requests.reserve(), Ok(-5));
    }

    #[test]
    fn exhausted_ids_never_wrap_or_repeat() {
        let mut requests = InventoryRequests {
            next: Some(i32::MIN + 1),
            state: State::Ready,
        };
        let id = requests.reserve().unwrap();
        assert_eq!(id, i32::MIN + 1);
        assert!(requests.response(id));
        assert!(requests.reconciled());
        assert_eq!(requests.reserve(), Err(ReserveError::IdsExhausted));
    }

    #[test]
    fn world_reset_preserves_ids_and_blocks_uncertain_requests() {
        let mut requests = InventoryRequests::default();
        let id = requests.reserve().unwrap();
        assert!(requests.response(id));
        assert!(requests.reconciled());
        requests.world_reset();
        let next = requests.reserve().unwrap();
        assert_eq!(next, -3);
        requests.world_reset();
        assert!(!requests.response(next));
        assert!(!requests.reconciled());
        assert_eq!(requests.reserve(), Err(ReserveError::NotReady));
    }
}
