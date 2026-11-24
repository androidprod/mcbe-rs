//! Parse commands before starting DNS, authentication or connection work.

use anyhow::{Context, Result, bail, ensure};
use mcbe_rs_core::{ChatText, ClientCommand};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Command {
    Query,
    Connect,
    ConnectOnline,
}

pub struct Arguments {
    pub command: Command,
    pub address: String,
    pub player_name: Option<String>,
    pub walk: Option<f32>,
    pub client_auth: bool,
    pub chat: Option<ChatText>,
    pub interactive: bool,
    pub debug: bool,
}

impl Arguments {
    pub fn parse(args: &[String]) -> Result<Self> {
        let command = match args.first().map(String::as_str) {
            Some("query") => Command::Query,
            Some("connect") => Command::Connect,
            Some("connect-online") => Command::ConnectOnline,
            _ => bail!("unknown or missing command"),
        };
        let address = args.get(1).context("missing host:port")?.clone();
        let (player_name, mut index) = if command == Command::Connect {
            let name = args.get(2).context("missing offline player name")?;
            ensure!(
                !name.starts_with("--") && !name.trim().is_empty(),
                "missing offline player name"
            );
            (Some(name.clone()), 3)
        } else {
            (None, 2)
        };
        let mut result = Self {
            command,
            address,
            player_name,
            walk: None,
            client_auth: false,
            chat: None,
            interactive: false,
            debug: false,
        };
        ensure!(
            command != Command::Query || args.len() == 2,
            "query does not accept connection options"
        );
        while index < args.len() {
            match args[index].as_str() {
                "--walk-z" => {
                    ensure!(result.walk.is_none(), "duplicate --walk-z");
                    index += 1;
                    let distance = args
                        .get(index)
                        .context("missing --walk-z distance")?
                        .parse::<f32>()
                        .context("invalid walk distance")?;
                    ClientCommand::WalkZ(distance).validate()?;
                    result.walk = Some(distance);
                }
                "--client-auth" => {
                    ensure!(!result.client_auth, "duplicate --client-auth");
                    result.client_auth = true;
                }
                "--chat" => {
                    ensure!(result.chat.is_none(), "duplicate --chat");
                    index += 1;
                    result.chat = Some(ChatText::new(
                        args.get(index).context("missing --chat message")?.clone(),
                    )?);
                }
                "--interactive" => {
                    ensure!(!result.interactive, "duplicate --interactive");
                    result.interactive = true;
                }
                "-d" | "--debug" => {
                    ensure!(!result.debug, "duplicate -d/--debug");
                    result.debug = true;
                }
                _ => bail!("unknown connection option"),
            }
            index += 1;
        }
        Ok(result)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn parse(args: &[&str]) -> Result<Arguments> {
        Arguments::parse(&args.iter().map(|arg| (*arg).to_owned()).collect::<Vec<_>>())
    }

    #[test]
    fn connection_options_work_in_any_order() {
        for args in [
            vec![
                "connect",
                "localhost:19132",
                "Alex",
                "--chat",
                "こんにちは",
                "--client-auth",
                "--walk-z",
                "2",
            ],
            vec![
                "connect",
                "localhost:19132",
                "Alex",
                "--walk-z",
                "2",
                "--client-auth",
                "--chat",
                "こんにちは",
            ],
        ] {
            let args = parse(&args).unwrap();
            assert_eq!(args.command, Command::Connect);
            assert_eq!(args.player_name.as_deref(), Some("Alex"));
            assert_eq!(args.walk, Some(2.0));
            assert!(args.client_auth);
            assert_eq!(args.chat.unwrap().as_str(), "こんにちは");
        }
    }

    #[test]
    fn online_chat_has_no_caller_selected_sender() {
        let args = parse(&["connect-online", "localhost:19132", "--chat", "hello"]).unwrap();
        assert_eq!(args.command, Command::ConnectOnline);
        assert!(args.player_name.is_none());
    }

    #[test]
    fn interactive_mode_is_opt_in_and_can_combine_with_one_shot_chat() {
        let defaults = parse(&["connect-online", "localhost:19132"]).unwrap();
        assert!(!defaults.interactive);
        assert!(!defaults.debug);
        let args = parse(&[
            "connect-online",
            "localhost:19132",
            "--interactive",
            "--chat",
            "hello",
            "-d",
        ])
        .unwrap();
        assert!(args.interactive);
        assert!(args.debug);
        assert_eq!(args.chat.unwrap().as_str(), "hello");
        let args = parse(&["connect", "localhost:19132", "Alex", "--debug"]).unwrap();
        assert!(args.debug);
        assert!(parse(&["connect-online", "localhost:19132", "--debug", "--debug"]).is_err());
        assert!(parse(&["query", "localhost:19132", "-d"]).is_err());
    }

    #[test]
    fn malformed_options_fail_before_network_work() {
        for args in [
            vec![],
            vec!["connect"],
            vec!["connect", "localhost:19132", "--chat", "hello"],
            vec!["query", "localhost:19132", "--chat", "hello"],
            vec!["connect-online", "localhost:19132", "--chat"],
            vec!["connect-online", "localhost:19132", "--chat", "/help"],
            vec![
                "connect-online",
                "localhost:19132",
                "--chat",
                "hello\nworld",
            ],
            vec![
                "connect-online",
                "localhost:19132",
                "--chat",
                "a",
                "--chat",
                "b",
            ],
            vec!["connect-online", "localhost:19132", "--walk-z", "NaN"],
            vec!["connect-online", "localhost:19132", "--walk-z", "9"],
            vec![
                "connect-online",
                "localhost:19132",
                "--client-auth",
                "--client-auth",
            ],
            vec!["connect-online", "localhost:19132", "--unknown"],
        ] {
            assert!(parse(&args).is_err(), "accepted invalid args");
        }
    }
}
