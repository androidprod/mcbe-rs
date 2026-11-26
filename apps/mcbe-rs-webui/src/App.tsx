import { useEffect, useState } from "react";
import { createWebSocketClient, type McbeClient } from "@mcbe-rs/client";
import { MinecraftGame } from "@mcbe-rs/ui";

export function App() {
  const [client, setClient] = useState<McbeClient | null>(null);

  useEffect(() => {
    const connection = createWebSocketClient();
    setClient(connection);
    return () => connection.dispose?.();
  }, []);

  return client ? <MinecraftGame client={client} /> : null;
}
