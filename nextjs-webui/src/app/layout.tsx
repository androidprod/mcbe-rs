import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "mcbe-rs | Minecraft 操作UI",
  description: "本物のMinecraft風の一人称操作で Bot とローカル砂場を動かす WebUI",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" className="mc-root">
      <body>{children}</body>
    </html>
  );
}
