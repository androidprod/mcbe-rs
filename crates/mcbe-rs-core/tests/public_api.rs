//! Exercise the root API as a frontend crate would, without a live server.

use mcbe_rs_core::{ConnectOptions, GAME_VERSION, connect_offline};
use std::time::Duration;

#[test]
fn connection_options_keep_frontend_defaults() {
    let server = "127.0.0.1:19132".parse().unwrap();
    let options = ConnectOptions::new(server, "Alex");
    assert_eq!(options.server, server);
    assert_eq!(options.player_name, "Alex");
    assert_eq!(options.game_version, GAME_VERSION);
    assert_eq!(options.device_id, None);
    assert_eq!(options.timeout, Duration::from_secs(30));
}

#[tokio::test]
async fn root_connection_api_rejects_empty_name_without_network() {
    let options = ConnectOptions::new("127.0.0.1:19132".parse().unwrap(), "\t ");
    let error = connect_offline(&options)
        .await
        .err()
        .expect("invalid name must fail before connecting");
    assert!(error.to_string().contains("player name"));
}

#[test]
fn shared_sign_in_future_can_run_on_a_tokio_worker() {
    fn assert_send<T: Send>(_: T) {}
    // Construct and drop the future without polling: no authentication request
    // is sent and no real credentials are needed.
    assert_send(mcbe_rs_core::auth::sign_in(GAME_VERSION, |_| Ok(())));
}

#[test]
fn frontend_can_supply_its_own_account_backend() {
    use mcbe_rs_core::storage::{AccountStore, StoredAccount, load_account};

    struct EmptyBackend;
    impl AccountStore for EmptyBackend {
        fn load(&mut self) -> anyhow::Result<Option<StoredAccount>> {
            Ok(None)
        }

        fn save(&mut self, _account: &StoredAccount) -> anyhow::Result<()> {
            anyhow::bail!("read-only test backend")
        }
    }

    let mut store: Box<dyn AccountStore> = Box::new(EmptyBackend);
    assert!(
        load_account(store.as_mut(), GAME_VERSION)
            .unwrap()
            .is_none()
    );
}
