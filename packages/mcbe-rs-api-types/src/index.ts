export type SessionStatus = "active" | "disconnected" | "failed" | "closed";

export type SessionPhase = "resource_packs" | "loading_world" | "initialized";

export type TextKind =
  | "raw"
  | "chat"
  | "translate"
  | "popup"
  | "jukebox_popup"
  | "tip"
  | "system"
  | "whisper"
  | "announcement"
  | "text_object_whisper"
  | "text_object"
  | "text_object_announcement";

export interface DisconnectInfo {
  reason_code: number;
  message: string | null;
}

export interface PlayerSnapshot {
  runtime_id: number;
  position: [number, number, number];
  rotation: [number, number];
}

export interface TextMessageDto {
  kind: TextKind;
  source: string | null;
  text: string;
  localize: boolean;
  filtered: boolean;
}

export type SessionEventDto =
  | ({ type: "text_received" } & TextMessageDto)
  | { type: "status_changed"; status: SessionStatus }
  | ({ type: "disconnected" } & DisconnectInfo)
  | { type: "phase_changed"; phase: SessionPhase }
  | { type: "player_changed"; player: PlayerSnapshot | null }
  | { type: "world_reset" }
  | { type: "sub_chunks_received"; loaded_sub_chunks: number };

export interface TerrainPaletteEntry {
  name?: string;
  properties?: Record<string, unknown>;
  boxes?: number[][];
}

export interface TerrainPayload {
  y?: number;
  rows?: string[];
  layers?: string[][];
  origin?: [number, number, number];
  bottom?: number;
  player?: [number, number, number];
  cells?: (number[] | null)[];
  palette?: Record<string, TerrainPaletteEntry>;
  registry_size?: number;
}

export interface StatusPayload {
  connected: boolean;
  phase?: string;
  respawning?: boolean;
  rotation?: [number, number];
  loaded_sub_chunks?: number;
  server_eye?: [number, number, number] | null;
  predicted_feet?: [number, number, number] | null;
  walking_blocked?: boolean;
  last_error?: string | null;
  terrain?: TerrainPayload | null;
}

export type Command =
  | { op: "status" | "connect" | "disconnect" | "reconnect" | "clear_account" | "terrain" | "stop" | "jump" }
  | { op: "walk" | "walk_x"; distance: number }
  | { op: "look"; pitch: number; yaw: number }
  | { op: "set_auto_jump"; enabled: boolean }
  | { op: "chat"; text: string };

export interface CommandResult<T = unknown> {
  result?: T;
  error?: string;
  id?: number;
}

export interface BlockStatePayload {
  id: number;
  name: string;
  properties: Record<string, unknown>;
  boxes: number[][];
}
