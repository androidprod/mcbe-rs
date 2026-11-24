"use client";

import dynamic from "next/dynamic";

const MinecraftGame = dynamic(
  () => import("@/components/minecraft/MinecraftGame"),
  {
    ssr: false,
    loading: () => (
      <div className="mc-boot" role="status" aria-live="polite">
        ワールドを読み込み中…
      </div>
    ),
  },
);

export default function Home() {
  return <MinecraftGame />;
}
