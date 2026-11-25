import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createTauriClient,
  createWebSocketClient,
} from "@mcbe-rs/client";
import {
  MinecraftGame,
  type ConnectionSettings,
} from "@mcbe-rs/ui";

export function App() {
  const [settings, setSettings] = useState<ConnectionSettings>({
    mode: "tauri",
    wsUrl: "ws://127.0.0.1:8787/ws",
    server: "127.0.0.1:19132",
    authMode: "offline",
    playerName: "mcbe-rs",
  });

  const client = useMemo(() => {
    if (settings.mode === "websocket") {
      return createWebSocketClient({ wsUrl: settings.wsUrl });
    }
    return createTauriClient();
  }, [settings.mode, settings.wsUrl]);

  useEffect(() => {
    if (settings.mode === "tauri" && client.configureSession) {
      void client.configureSession({
        server: settings.server,
        mode: settings.authMode,
        playerName: settings.playerName,
      });
    }
    return () => {
      client.dispose?.();
    };
  }, [client, settings.authMode, settings.mode, settings.playerName, settings.server]);

  const handleApplySettings = useCallback(async (next: ConnectionSettings) => {
    setSettings(next);
  }, []);

  return (
    <MinecraftGame
      client={client}
      connectionSettings={settings}
      onApplyConnectionSettings={handleApplySettings}
    />
  );
}
