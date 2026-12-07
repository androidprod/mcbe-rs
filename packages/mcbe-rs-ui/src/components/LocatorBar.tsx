import { useMemo } from "react";
import type { RemoteActorPayload } from "@mcbe-rs/api-types";

const PLAYER_COLORS = [
  "#55ff55",
  "#55ffff",
  "#ff55ff",
  "#ffff55",
  "#ffaa00",
  "#ff6b6b",
  "#60a5fa",
  "#c084fc",
];

function colorForPlayer(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return PLAYER_COLORS[Math.abs(hash) % PLAYER_COLORS.length];
}

function relativeAngle(dx: number, dz: number, yaw: number): number {
  const fwd = dx * -Math.sin(yaw) + dz * -Math.cos(yaw);
  const right = dx * Math.cos(yaw) + dz * -Math.sin(yaw);
  return Math.atan2(right, fwd);
}

const CARDINALS: ReadonlyArray<{ label: string; dx: number; dz: number }> = [
  { label: "N", dx: 0, dz: -1 },
  { label: "E", dx: 1, dz: 0 },
  { label: "S", dx: 0, dz: 1 },
  { label: "W", dx: -1, dz: 0 },
];

export interface LocatorBarProps {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  actors?: RemoteActorPayload[] | null;
}

export function LocatorBar({
  playerX,
  playerY,
  playerZ,
  playerYaw,
  actors,
}: LocatorBarProps) {
  const halfSpan = Math.PI / 2; // ±90 degrees (180° total bar)

  const cardinals = useMemo(() => {
    const out: Array<{ label: string; pct: number }> = [];
    for (const c of CARDINALS) {
      const ang = relativeAngle(c.dx, c.dz, playerYaw);
      if (Math.abs(ang) <= halfSpan * 0.94) {
        out.push({ label: c.label, pct: 50 + (ang / halfSpan) * 48 });
      }
    }
    return out;
  }, [playerYaw]);

  const markers = useMemo(() => {
    if (!actors?.length) return [];
    const out: Array<{
      id: string;
      name: string;
      pct: number;
      size: "lg" | "md" | "sm";
      elevation: "up" | "down" | "level";
      distance: number;
      color: string;
      clamped: boolean;
    }> = [];
    for (const actor of actors) {
      const isPlayer =
        actor.category === "player" ||
        actor.kind === "minecraft:player" ||
        actor.kind === "player";
      if (!isPlayer || !actor.feet || actor.feet.length < 3) continue;
      if (actor.sneaking) continue; // Bedrock Locator Bar hides sneaking players
      const dx = actor.feet[0] - playerX;
      const dy = actor.feet[1] - playerY;
      const dz = actor.feet[2] - playerZ;
      const dist = Math.hypot(dx, dy, dz);
      if (!Number.isFinite(dist) || dist < 0.5) continue;
      const ang = relativeAngle(dx, dz, playerYaw);
      const clamped = Math.abs(ang) > halfSpan;
      const clampedAng = Math.max(-halfSpan, Math.min(halfSpan, ang));
      const pct = 50 + (clampedAng / halfSpan) * 47;
      const size = dist < 18 ? "lg" : dist < 56 ? "md" : "sm";
      const elevation = dy >= 6 ? "up" : dy <= -6 ? "down" : "level";
      const name = actor.name?.trim() || `Player ${actor.runtime_id}`;
      out.push({
        id: actor.runtime_id,
        name,
        pct,
        size,
        elevation,
        distance: Math.round(dist),
        color: colorForPlayer(actor.uuid || actor.runtime_id || name),
        clamped,
      });
    }
    return out;
  }, [actors, playerX, playerY, playerZ, playerYaw]);

  return (
    <div className="ore-locator-bar" role="region" aria-label="ロケーターバー">
      <div className="ore-locator-bar__track">
        <span className="ore-locator-bar__center-tick" aria-hidden="true" />
        {cardinals.map((c) => (
          <span
            key={c.label}
            className="ore-locator-bar__cardinal"
            style={{ left: `${c.pct}%` }}
            aria-hidden="true"
          >
            {c.label}
          </span>
        ))}
        {markers.map((m) => (
          <span
            key={m.id}
            className={`ore-locator-pip ore-locator-pip--${m.size}`}
            data-clamped={m.clamped}
            style={{ left: `${m.pct}%`, color: m.color }}
            title={`${m.name} (${m.distance}m)`}
          >
            {m.elevation === "up" && <span className="ore-locator-pip__arrow ore-locator-pip__arrow--up">▲</span>}
            <span className="ore-locator-pip__dot" style={{ background: m.color }} />
            {m.elevation === "down" && <span className="ore-locator-pip__arrow ore-locator-pip__arrow--down">▼</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
