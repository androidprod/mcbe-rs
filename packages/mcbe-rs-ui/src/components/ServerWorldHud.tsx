import type { BossBarInfo, StatusPayload } from "@mcbe-rs/api-types";
import { stripFormatting } from "../lib/mc/chatText";

const BOSS_BAR_COLORS: Record<number, { fill: string; glow: string }> = {
  0: { fill: "#ec00b8", glow: "rgba(236, 0, 184, 0.45)" }, // Pink
  1: { fill: "#00b7ec", glow: "rgba(0, 183, 236, 0.45)" }, // Blue
  2: { fill: "#e02424", glow: "rgba(224, 36, 36, 0.5)" },  // Red (Raid, etc.)
  3: { fill: "#22c55e", glow: "rgba(34, 197, 94, 0.45)" }, // Green
  4: { fill: "#eab308", glow: "rgba(234, 179, 8, 0.45)" }, // Yellow
  5: { fill: "#a832db", glow: "rgba(168, 50, 219, 0.45)" }, // Purple (Ender Dragon / Wither)
  6: { fill: "#e5e7eb", glow: "rgba(229, 231, 235, 0.45)" }, // White
};

const BOSS_BAR_NOTCHES: Record<number, number> = {
  1: 6,
  2: 10,
  3: 12,
  4: 20,
};

const RAID_AND_BOSS_LABELS: Record<string, string> = {
  "bar.event.raid.name": "襲撃 (Raid)",
  "bar.event.raid.victory": "襲撃 - 勝利！",
  "bar.event.raid.defeat": "襲撃 - 敗北",
  "entity.ender_dragon.name": "エンダードラゴン",
  "entity.wither.name": "ウィザー",
};

function formatBossBarName(raw: string): string {
  const clean = stripFormatting(raw).trim();
  const key = clean.replace(/^%/, "");
  if (RAID_AND_BOSS_LABELS[key]) return RAID_AND_BOSS_LABELS[key];
  if (key.startsWith("bar.event.raid.remaining")) return "襲撃 (Raid)";
  return clean || "ボス";
}

function resolveBossColor(bar: BossBarInfo): { fill: string; glow: string } {
  if (typeof bar.color === "number" && BOSS_BAR_COLORS[bar.color]) {
    return BOSS_BAR_COLORS[bar.color];
  }
  const lower = bar.name.toLowerCase();
  if (lower.includes("raid") || lower.includes("襲撃")) {
    return BOSS_BAR_COLORS[2];
  }
  return BOSS_BAR_COLORS[5];
}

export function ServerWorldHud({ status }: { status: StatusPayload }) {
  const sidebar = status.scoreboard_sidebar;
  return (
    <>
      {!!status.boss_bars?.length && (
        <div className="ore-boss-bars" role="region" aria-label="ボス・イベントゲージ">
          {status.boss_bars.map((bar) => {
            const pct = Math.min(100, Math.max(0, Math.round(bar.health_percent * 1000) / 10));
            const palette = resolveBossColor(bar);
            const notches = typeof bar.overlay === "number" ? (BOSS_BAR_NOTCHES[bar.overlay] ?? 0) : 0;
            const isRaid = bar.name.toLowerCase().includes("raid") || bar.name.includes("襲撃");
            return (
              <div key={bar.unique_id} className="ore-boss-bar" data-raid={isRaid}>
                <div className="ore-boss-bar__title">{formatBossBarName(bar.name)}</div>
                <div className="ore-boss-bar__track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className="ore-boss-bar__fill"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(180deg, ${palette.fill}, ${palette.fill}cc)`,
                      boxShadow: `0 0 8px ${palette.glow}`,
                    }}
                  />
                  {notches > 0 && (
                    <div className="ore-boss-bar__notches" aria-hidden="true">
                      {Array.from({ length: notches - 1 }, (_, i) => (
                        <span
                          key={i}
                          className="ore-boss-bar__notch"
                          style={{ left: `${((i + 1) / notches) * 100}%` }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {sidebar && (
        <section className="ore-scoreboard" aria-label="スコアボード">
          <strong>{stripFormatting(sidebar.label || sidebar.objective)}</strong>
          <ol>
            {sidebar.entries.map((entry, index) => (
              <li key={index}><span>{stripFormatting(entry.name)}</span> <b>{entry.score}</b></li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
