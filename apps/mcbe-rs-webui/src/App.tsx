import { useEffect, useMemo } from "react";
import { createWebSocketClient } from "@mcbe-rs/client";
import { MinecraftGame } from "@mcbe-rs/ui";

export function App() {
  const client = useMemo(() => createWebSocketClient(), []);

  useEffect(() => {
    return () => {
      client.dispose?.();
    };
  }, [client]);

  return <MinecraftGame client={client} />;
}
