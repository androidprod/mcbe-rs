import type { StatusPayload } from "@mcbe-rs/api-types";
import type { ResolvedBlockVisual } from "../lib/mc/blockVisuals";
import { formatBindCode, type Keybindings } from "../lib/mc/keybinds";

export type DebugTargetInfo = {
  block: {
    x: number;
    y: number;
    z: number;
    face: number | null;
    distance: number;
    visual: ResolvedBlockVisual;
    properties?: Record<string, unknown> | null;
    waterlogged: boolean;
    effectiveBreakSeconds: number;
  } | null;
  entity: {
    runtimeId: string;
    kind: string;
    distance: number;
  } | null;
};

export type DebugPlayerState = {
  x: number;
  y: number;
  z: number;
  feetY: number;
  yawDeg: number;
  pitchDeg: number;
  facingLabel: string;
  vx: number;
  vy: number;
  vz: number;
  onGround: boolean;
  sneaking: boolean;
  sprinting: boolean;
  inLiquid: "water" | "lava" | null;
  climbing: boolean;
  eyeHeight: number;
  hitboxHeight: number;
  fps: number;
  cameraMode: "first" | "third_back" | "third_front";
  worldTicks: number;
  practice: boolean;
};

function dimensionName(dim: number | null | undefined): string {
  switch (dim) {
    case 0:
      return "minecraft:overworld (0)";
    case 1:
      return "minecraft:the_nether (1)";
    case 2:
      return "minecraft:the_end (2)";
    default:
      return "minecraft:overworld (local)";
  }
}

function difficultyLabel(diff: number | null | undefined): string {
  switch (diff) {
    case 0:
      return "Peaceful (0)";
    case 1:
      return "Easy (1)";
    case 2:
      return "Normal (2)";
    case 3:
      return "Hard (3)";
    default:
      return "Unknown";
  }
}

function faceLabel(face: number | null): string {
  switch (face) {
    case 0:
      return "Bottom (-Y)";
    case 1:
      return "Top (+Y)";
    case 2:
      return "North (-Z)";
    case 3:
      return "South (+Z)";
    case 4:
      return "West (-X)";
    case 5:
      return "East (+X)";
    default:
      return "-";
  }
}

export function BedrockDebugHud({
  player,
  status,
  target,
  bindings,
  aiSyncing,
}: {
  player: DebugPlayerState;
  status: StatusPayload | null;
  target: DebugTargetInfo;
  bindings: Keybindings;
  aiSyncing: boolean;
}) {
  const bx = Math.floor(player.x);
  const by = Math.floor(player.feetY);
  const bz = Math.floor(player.z);
  const cx = Math.floor(bx / 16);
  const cy = Math.floor(by / 16);
  const cz = Math.floor(bz / 16);
  const lx = ((bx % 16) + 16) % 16;
  const ly = ((by % 16) + 16) % 16;
  const lz = ((bz % 16) + 16) % 16;
  const horizSpeed = Math.hypot(player.vx, player.vz);
  const day = Math.floor(player.worldTicks / 24000);
  const timeOfDay = ((Math.trunc(player.worldTicks) % 24000) + 24000) % 24000;

  const states: string[] = [];
  if (player.onGround) states.push("Ground");
  else states.push("Airborne");
  if (player.sneaking) states.push("Sneaking");
  if (player.sprinting) states.push("Sprinting");
  if (player.inLiquid) states.push(player.inLiquid === "water" ? "Water" : "Lava");
  if (player.climbing) states.push("Climbing");
  if (status?.flying) states.push("Flying");

  const blockTarget = target.block;
  const entityTarget = target.entity;
  const propEntries = Object.entries(blockTarget?.properties ?? {});

  return (
    <div className="ore-f3-overlay" aria-label="Bedrock F3 デバッグ情報">
      <div className="ore-f3-col ore-f3-col--left">
        <div className="ore-f3-line ore-f3-line--title">
          Minecraft Bedrock Edition (mcbe-rs · {player.practice ? "Practice" : status?.phase ?? "Offline"})
        </div>
        <div className="ore-f3-line">
          FPS: {player.fps} | Day {day} ({timeOfDay} ticks) | Camera: {player.cameraMode}
        </div>
        <div className="ore-f3-line">
          Mode: {status?.game_mode ?? (player.practice ? "creative/practice" : "unknown")} | Diff:{" "}
          {difficultyLabel(status?.difficulty)}
        </div>
        <div className="ore-f3-line">
          Dimension: {dimensionName(status?.dimension)} | SubChunks: {status?.loaded_sub_chunks ?? 0}
        </div>
        <div className="ore-f3-line ore-f3-line--accent">
          XYZ: {player.x.toFixed(3)} / {player.feetY.toFixed(3)} / {player.z.toFixed(3)} (Eye: {player.y.toFixed(3)})
        </div>
        <div className="ore-f3-line">
          Block: {bx} {by} {bz} | Chunk: {cx} {cy} {cz} [{lx} {ly} {lz}]
        </div>
        <div className="ore-f3-line">
          Facing: {player.facingLabel} ({player.yawDeg.toFixed(1)}° / {player.pitchDeg.toFixed(1)}°)
        </div>
        <div className="ore-f3-line">
          Motion: H {horizSpeed.toFixed(2)} m/s | Y {player.vy.toFixed(2)} m/s | [{states.join(", ")}]
        </div>
        <div className="ore-f3-line">
          Hitbox: 0.60 × {player.hitboxHeight.toFixed(2)} (EyeOffset {player.eyeHeight.toFixed(2)})
          {status?.player_box && ` | ServerAABB [${status.player_box.map((v) => v.toFixed(2)).join(", ")}]`}
        </div>
        <div className="ore-f3-line">
          Entities: {status?.actors?.length ?? 0} | API/AI: {aiSyncing ? "Syncing" : "Idle"} |{" "}
          {formatBindCode(bindings.toggleDebugHud)}:Debug {formatBindCode(bindings.togglePerspective)}:視点{" "}
          {formatBindCode(bindings.toggleHud)}:HUD
        </div>
      </div>

      <div className="ore-f3-col ore-f3-col--right">
        {status?.vitals && (
          <div className="ore-f3-line">
            Vitals: HP {(status.vitals.health ?? 0).toFixed(1)}/{status.vitals.max_health ?? 20} | Absorb{" "}
            {status.vitals.absorption ?? 0} | Food {status.vitals.hunger ?? 20} | Armor {status.vitals.armor ?? 0}
          </div>
        )}
        {blockTarget ? (
          <>
            <div className="ore-f3-line ore-f3-line--accent">
              Targeted Block: minecraft:{blockTarget.visual.name}
            </div>
            <div className="ore-f3-line">
              Pos: {blockTarget.x}, {blockTarget.y}, {blockTarget.z} | Face: {faceLabel(blockTarget.face)} | Dist:{" "}
              {blockTarget.distance.toFixed(2)}m
            </div>
            <div className="ore-f3-line">
              Kind: {blockTarget.visual.kind} | Boxes: {blockTarget.visual.boxes?.length ?? (blockTarget.visual.kind === "cube" ? 1 : 0)}{" "}
              | Sound: {blockTarget.visual.sound}
              {blockTarget.waterlogged ? " | #waterlogged" : ""}
            </div>
            <div className="ore-f3-line">
              Break:{" "}
              {blockTarget.effectiveBreakSeconds < 0
                ? "Unbreakable"
                : `${blockTarget.effectiveBreakSeconds.toFixed(2)}s`}{" "}
              (Base:{" "}
              {blockTarget.visual.breakSeconds < 0 ? "-1" : `${blockTarget.visual.breakSeconds.toFixed(2)}s`})
            </div>
            {propEntries.slice(0, 6).map(([k, v]) => (
              <div key={k} className="ore-f3-line ore-f3-line--prop">
                {k}: {String(v)}
              </div>
            ))}
          </>
        ) : entityTarget ? (
          <>
            <div className="ore-f3-line ore-f3-line--accent">
              Targeted Entity: {entityTarget.kind}
            </div>
            <div className="ore-f3-line">
              RuntimeID: {entityTarget.runtimeId} | Dist: {entityTarget.distance.toFixed(2)}m
            </div>
          </>
        ) : (
          <div className="ore-f3-line">Targeted: None (&gt; 5.0m)</div>
        )}
      </div>
    </div>
  );
}
