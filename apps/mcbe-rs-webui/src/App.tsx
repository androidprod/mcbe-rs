import { useEffect, useState } from "react";
import { createWebSocketClient, type McbeClient } from "@mcbe-rs/client";
import { MinecraftGame, StreamControlPanel, StreamViewport } from "@mcbe-rs/ui";

function detectStreamAppMode(): "control" | "view" | null {
  const meta = document.querySelector('meta[name="mcbe-stream-app"]')?.getAttribute("content");
  if (meta === "control" || meta === "view") return meta;
  return null;
}

export function App() {
  const streamMode = detectStreamAppMode();
  const [client, setClient] = useState<McbeClient | null>(null);

  useEffect(() => {
    if (streamMode) return;
    const connection = createWebSocketClient();
    setClient(connection);
    return () => connection.dispose?.();
  }, [streamMode]);

  if (streamMode === "control") return <StreamControlPanel />;
  if (streamMode === "view") return <StreamViewport />;
  return client ? <MinecraftGame client={client} /> : null;
}
