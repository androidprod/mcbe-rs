//! Optional, bounded stdin input for the standalone CLI.
//!
//! A detached OS thread owns blocking stdin. Do not use Tokio's blocking pool:
//! a pending stdin read there could prevent runtime shutdown. This thread is
//! intentionally not joined when quitting; process exit ends a blocked read.
//! This is CLI-only, not a reusable input service for an embedded client.

use mcbe_rs_core::ChatText;
use std::io::{self, BufRead};
use tokio::sync::mpsc;

const INPUT_CAPACITY: usize = 8;
const MAX_INPUT_BYTES: usize = 4096;

pub enum InputEvent {
    Chat(ChatText),
    Quit,
    Rejected(String),
    Eof,
    Failed(io::Error),
}

pub fn spawn_stdin() -> io::Result<mpsc::Receiver<InputEvent>> {
    let (sender, receiver) = mpsc::channel(INPUT_CAPACITY);
    std::thread::Builder::new()
        .name("mcbe-cli-stdin".into())
        .spawn(move || {
            let stdin = io::stdin();
            pump(&mut stdin.lock(), sender);
        })?;
    Ok(receiver)
}

/// With no reader, remain pending rather than polling or touching stdin.
pub async fn next_input(receiver: &mut Option<mpsc::Receiver<InputEvent>>) -> InputEvent {
    match receiver {
        Some(receiver) => receiver.recv().await.unwrap_or(InputEvent::Eof),
        None => std::future::pending().await,
    }
}

fn pump(reader: &mut impl BufRead, sender: mpsc::Sender<InputEvent>) {
    while !sender.is_closed() {
        let event = read_event(reader).unwrap_or_else(InputEvent::Failed);
        let terminal = matches!(
            event,
            InputEvent::Quit | InputEvent::Eof | InputEvent::Failed(_)
        );
        // Backpressure applies only to this OS thread, never the network loop.
        if sender.blocking_send(event).is_err() || terminal {
            return;
        }
    }
}

fn read_event(reader: &mut impl BufRead) -> io::Result<InputEvent> {
    let mut bytes = Vec::new();
    let mut overflow = false;
    let mut saw_input = false;
    let newline = loop {
        let buffer = reader.fill_buf()?;
        if buffer.is_empty() {
            if !saw_input {
                return Ok(InputEvent::Eof);
            }
            break false;
        }
        saw_input = true;
        let end = buffer.iter().position(|byte| *byte == b'\n');
        let length = end.unwrap_or(buffer.len());
        if !overflow {
            if length > MAX_INPUT_BYTES.saturating_sub(bytes.len()) {
                overflow = true;
                bytes.clear();
            } else {
                bytes.extend_from_slice(&buffer[..length]);
            }
        }
        // Drain oversized lines through the delimiter without retaining them.
        reader.consume(length + usize::from(end.is_some()));
        if end.is_some() {
            break true;
        }
    };
    if overflow {
        return Ok(InputEvent::Rejected("input line exceeds 4096 bytes".into()));
    }
    if newline && bytes.last() == Some(&b'\r') {
        bytes.pop();
    }
    let Ok(text) = String::from_utf8(bytes) else {
        return Ok(InputEvent::Rejected("input must be UTF-8".into()));
    };
    if text.trim() == "/quit" {
        return Ok(InputEvent::Quit);
    }
    Ok(match ChatText::new(text) {
        Ok(text) => InputEvent::Chat(text),
        Err(error) => InputEvent::Rejected(error.to_string()),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{BufReader, Cursor};

    #[test]
    fn reads_unicode_crlf_and_final_line_without_newline() {
        let mut reader = Cursor::new("こんにちは\r\nlast line");
        for expected in ["こんにちは", "last line"] {
            assert!(
                matches!(read_event(&mut reader).unwrap(), InputEvent::Chat(text) if text.as_str() == expected)
            );
        }
        assert!(matches!(read_event(&mut reader).unwrap(), InputEvent::Eof));
    }

    #[test]
    fn quit_is_local_and_other_slash_commands_are_rejected() {
        let mut reader = Cursor::new("/quit\n/help\n");
        assert!(matches!(read_event(&mut reader).unwrap(), InputEvent::Quit));
        assert!(matches!(
            read_event(&mut reader).unwrap(),
            InputEvent::Rejected(_)
        ));
    }

    #[test]
    fn invalid_text_does_not_consume_the_next_line() {
        let mut reader = Cursor::new(b"\xff\n\nbad\x1btext\nhello\n");
        for _ in 0..3 {
            assert!(matches!(
                read_event(&mut reader).unwrap(),
                InputEvent::Rejected(_)
            ));
        }
        assert!(
            matches!(read_event(&mut reader).unwrap(), InputEvent::Chat(text) if text.as_str() == "hello")
        );
    }

    #[test]
    fn oversized_line_is_drained_across_small_buffers() {
        let input = format!("{}\nhello\n", "x".repeat(MAX_INPUT_BYTES + 100));
        let mut reader = BufReader::with_capacity(7, Cursor::new(input));
        assert!(matches!(
            read_event(&mut reader).unwrap(),
            InputEvent::Rejected(_)
        ));
        assert!(
            matches!(read_event(&mut reader).unwrap(), InputEvent::Chat(text) if text.as_str() == "hello")
        );
    }

    #[test]
    fn worker_delivers_ordered_messages_and_stops_at_quit() {
        let (sender, mut receiver) = mpsc::channel(1);
        let worker = std::thread::spawn(move || {
            pump(&mut Cursor::new("hello\n/quit\nnot sent\n"), sender);
        });
        assert!(
            matches!(receiver.blocking_recv(), Some(InputEvent::Chat(text)) if text.as_str() == "hello")
        );
        assert!(matches!(receiver.blocking_recv(), Some(InputEvent::Quit)));
        assert!(receiver.blocking_recv().is_none());
        worker.join().unwrap();
    }

    #[test]
    fn dropping_receiver_releases_a_worker_with_queued_input() {
        let (sender, receiver) = mpsc::channel(1);
        let (ready, queued) = std::sync::mpsc::channel();
        let worker = std::thread::spawn(move || {
            assert!(
                sender
                    .blocking_send(InputEvent::Chat(ChatText::new("queued").unwrap()))
                    .is_ok()
            );
            ready.send(()).unwrap();
            pump(&mut Cursor::new("hello\nworld\nmore\n"), sender);
        });
        queued.recv().unwrap();
        drop(receiver);
        worker.join().unwrap();
    }

    #[test]
    fn io_error_is_delivered_once_and_closes_the_worker_channel() {
        struct BrokenReader;
        impl io::Read for BrokenReader {
            fn read(&mut self, _buffer: &mut [u8]) -> io::Result<usize> {
                Err(io::Error::other("test read failure"))
            }
        }
        impl BufRead for BrokenReader {
            fn fill_buf(&mut self) -> io::Result<&[u8]> {
                Err(io::Error::other("test read failure"))
            }
            fn consume(&mut self, _amount: usize) {
                panic!("failed input must not be consumed")
            }
        }
        let (sender, mut receiver) = mpsc::channel(1);
        pump(&mut BrokenReader, sender);
        assert!(matches!(
            receiver.blocking_recv(),
            Some(InputEvent::Failed(_))
        ));
        assert!(receiver.blocking_recv().is_none());
    }

    #[tokio::test]
    async fn cancelling_an_input_wait_does_not_lose_the_next_message() {
        let (sender, receiver) = mpsc::channel(1);
        let mut receiver = Some(receiver);
        tokio::select! {
            biased;
            _ = next_input(&mut receiver) => panic!("empty input should wait"),
            _ = tokio::task::yield_now() => {}
        }
        assert!(
            sender
                .send(InputEvent::Chat(ChatText::new("hello").unwrap()))
                .await
                .is_ok()
        );
        assert!(
            matches!(next_input(&mut receiver).await, InputEvent::Chat(text) if text.as_str() == "hello")
        );
    }

    #[tokio::test]
    async fn disabled_input_remains_pending() {
        let mut receiver = None;
        tokio::select! {
            biased;
            _ = next_input(&mut receiver) => panic!("disabled input must remain pending"),
            _ = tokio::task::yield_now() => {}
        }
    }
}
