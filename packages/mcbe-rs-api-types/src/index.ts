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
  received_by?: string;
  text: string;
  localize: boolean;
  filtered: boolean;
  parameters?: string[];
}

export type SessionEventDto =
  | ({ type: "text_received" } & TextMessageDto)
  | { type: "status_changed"; status: SessionStatus }
  | ({ type: "disconnected" } & DisconnectInfo)
  | { type: "phase_changed"; phase: SessionPhase }
  | { type: "player_changed"; player: PlayerSnapshot | null }
  | { type: "world_reset" }
  | { type: "inventory_content_received" }
  | { type: "inventory_updated" }
  | { type: "inventory_request_result"; request_id: number; success: boolean; synchronized: boolean }
  | { type: "player_roster_changed"; uuid: string; name: string | null; listed: boolean }
  | { type: "entity_spawned"; runtime_id: string; unique_id: string; kind: string }
  | { type: "entity_removed"; runtime_id: string | null; unique_id: string }
  | { type: "entity_died"; runtime_id: string }
  | { type: "item_spawned"; runtime_id: string; unique_id: string; feet: [number, number, number]; item: ObservedItem | null }
  | { type: "item_picked_up"; runtime_id: string; collector_runtime_id: string; item: ObservedItem | null }
  | { type: "command_output"; request_id: string; success_count: number; messages: { message_id: string; parameters: string[] }[] }
  | { type: "vitals_changed"; vitals: PlayerVitals }
  | { type: "respawning_changed"; respawning: boolean }
  | {
      type: "motion_updated";
      feet: [number, number, number];
      rotation: [number, number];
      on_ground: boolean;
      sprinting: boolean;
      sneaking: boolean;
    }
  | { type: "local_swing" }
  | { type: "time_updated"; time: number }
  | { type: "events_lagged"; skipped: number }
  | { type: "sub_chunks_received"; loaded_sub_chunks: number }
  | { type: "block_updated"; x: number; y: number; z: number; runtime_id: number; layer: number };

export interface TerrainPaletteEntry {
  name?: string;
  properties?: Record<string, unknown>;
  boxes?: number[][];
  break_seconds?: number;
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
  on_ground?: boolean | null;
  sprinting?: boolean;
  sneaking?: boolean;
  using_item?: boolean;
  walking_blocked?: boolean;
  drive_unavailable?: "initializing" | "numeric_block_ids" | "game_mode" | "flying" | null;
  may_fly?: boolean | null;
  flying?: boolean | null;
  can_mine?: boolean;
  dimension?: number | null;
  game_mode?: string | null;
  player_box?: [number, number, number, number, number, number] | null;
  actors?: RemoteActorPayload[];
  vitals?: PlayerVitals | null;
  difficulty?: number | null;
  last_server_time?: number | null;
  inventory?: PlayerInventory | null;
  inventory_revision?: number;
  tracked_entity?: Record<string, unknown> | null;
  last_error?: string | null;
  terrain?: TerrainPayload | null;
}

export interface PlayerVitals {
  health: number | null;
  max_health: number | null;
  hunger: number | null;
  experience: number | null;
  level: number | null;
  absorption?: number | null;
  saturation?: number | null;
  armor?: number | null;
  air?: number | null;
  max_air?: number | null;
}

export interface InventoryItem {
  runtime_id: number;
  name: string | null;
  block_name: string | null;
  count: number;
}

export interface PlayerInventory {
  selected: number;
  slots: (InventoryItem | null)[];
}

export type ActorCategory =
  | "boss"
  | "crystal"
  | "player"
  | "hostile"
  | "projectile"
  | "hazard"
  | "passive"
  | "item"
  | "other";

export interface RemoteActorPayload {
  runtime_id: string;
  name?: string | null;
  uuid?: string | null;
  kind: string;
  category?: ActorCategory;
  feet: [number, number, number];
  velocity?: [number, number, number];
  yaw: number;
  health?: number | null;
  max_health?: number | null;
  dimensions?: [number, number];
  distance?: number;
}

export interface ObservedItem {
  runtime_id: number;
  name: string | null;
  block_name: string | null;
  count: number;
  aux_value: number;
}

export interface DrivePayload {
  eye: [number, number, number] | null;
  grounded: boolean | null;
  blocked: boolean;
  sprinting?: boolean;
  sneaking?: boolean;
}

export type RaycastPayload =
  | {
      kind: "block";
      position: [number, number, number];
      face: number;
      click: [number, number, number];
      distance: number;
      runtime_id: number | null;
      name: string | null;
      boxes?: number[][] | null;
    }
  | {
      kind: "actor";
      runtime_id: string;
      actor_kind: string;
      feet: [number, number, number];
      distance: number;
    }
  | { kind: "none" };

export interface BlockLookupPayload {
  position: [number, number, number];
  loaded: boolean;
  runtime_ids: number[] | null;
  name: string | null;
  properties: Record<string, unknown> | null;
  boxes: number[][] | null;
  break_seconds?: number | null;
  collision: string;
}

export type EquipTarget = "main_hand" | "offhand" | "head" | "torso" | "legs" | "feet";

export type Command =
  | {
      op:
        | "api_info"
        | "ping"
        | "status"
        | "observation"
        | "connect"
        | "disconnect"
        | "reconnect"
        | "clear_account"
        | "terrain"
        | "stop"
        | "jump"
        | "get_inventory"
        | "get_world_time"
        | "get_dimension"
        | "player_list"
        | "get_container"
        | "close_container"
        | "dismount"
        | "equip_best_weapon"
        | "get_world_state"
        | "check_dragon_defeated";
    }
  | { op: "resync_inventory"; wait?: boolean; timeout_ms?: number }
  | { op: "equip_armor"; slot: number; armor_slot?: "head" | "torso" | "legs" | "feet" }
  | { op: "equip_item"; slot?: number; item?: string; target?: EquipTarget; hotbar_slot?: number }
  | { op: "unequip_item"; target: Exclude<EquipTarget, "main_hand">; slot: number }
  | { op: "craft"; item?: string; recipe_network_id?: number; count?: number; destination_slot?: number; filter?: string }
  | { op: "drop_item"; slot?: number; count?: number; randomly?: boolean }
  | { op: "player_info" | "get_player_inventory"; name?: string; runtime_id?: string }
  | { op: "give_item"; name: string; slot?: number; count?: number }
  | { op: "transfer_inventory"; from: number; to: number; count: number }
  | { op: "get_chunks"; column?: [number, number] }
  | { op: "get_scoreboard"; objective?: string }
  | { op: "execute_command"; command: string }
  | { op: "get_item_info"; area?: "inventory" | "armor" | "offhand" | "container"; slot: number }
  | { op: "transfer_container"; inventory_slot: number; container_slot: number; to_container: boolean; count: number }
  | { op: "use_station"; action: "anvil" | "grindstone" | "enchant" | "trade"; destination_slot: number; option_id?: number; name?: string }
  | { op: "drive_vehicle"; forward: number; turn: number; pitch: number; yaw: number }
  | { op: "steer_glide"; pitch: number; yaw: number }
  | { op: "repeat_interact"; runtime_id: string; count: number; interval_ms?: number }
  | { op: "plan_path"; target: [number, number, number] }
  | { op: "navigate"; target?: [number, number, number] }
  | { op: "get_biome" | "request_sub_chunk"; position: [number, number, number] }
  | { op: "attack_nearest"; category?: "hostile" | "passive" | "player" | "boss" | "crystal"; cooldown_ms?: number; auto_equip?: boolean }
  | { op: "set_locomotion"; mode: "flight" | "swim" | "glide"; enabled: boolean }
  | { op: "drive_flight" | "drive_swim" | "drive_climb"; x: number; y: number; z: number; pitch: number; yaw: number }
  | { op: "pickup_items"; radius?: number; runtime_id?: string }
  | { op: "get_entity_attributes" | "get_entity_equipment" | "get_effects"; runtime_id?: string }
  | { op: "get_block_entities"; center?: [number, number, number]; radius?: number; filter?: string; limit?: number }
  | { op: "get_nearby_entities"; radius?: number; category?: string; kind?: string; include_items?: boolean; limit?: number }
  | {
      op: "track_entity";
      runtime_id?: string;
      clear?: boolean;
      aim?: boolean;
      lead_ticks?: number;
      projectile_speed?: number;
      projectile_gravity?: number;
    }
  | { op: "consume_item"; slot?: number; item?: string; wait?: boolean; use_duration_ms?: number }
  | { op: "find_end_crystals"; radius?: number }
  | {
      op: "track_ender_dragon";
      aim?: boolean;
      lead_ticks?: number;
      projectile_speed?: number;
      projectile_gravity?: number;
    }
  | { op: "block_state"; runtime_id: number }
  | { op: "get_block"; position: [number, number, number] }
  | {
      op: "scan_blocks";
      center?: [number, number, number];
      radius?: number;
      height?: number;
      filter?: string;
      limit?: number;
    }
  | { op: "raycast"; max_distance?: number }
  | { op: "walk" | "walk_x"; distance: number }
  | { op: "drive"; x: number; z: number; pitch: number; yaw: number; sprint?: boolean; sneak?: boolean }
  | { op: "look"; pitch: number; yaw: number }
  | { op: "look_at"; target: [number, number, number] }
  | {
      op: "look_at_actor";
      runtime_id: string;
      lead_ticks?: number;
      projectile_speed?: number;
      projectile_gravity?: number;
    }
  | { op: "set_auto_jump"; enabled: boolean }
  | { op: "select_hotbar"; slot: number }
  | { op: "move_inventory"; from: number; to: number }
  | { op: "place_block"; position: [number, number, number]; face: number; click: [number, number, number]; slot: number }
  | {
      op: "use_item";
      slot?: number;
      position?: [number, number, number];
      face?: number;
      click?: [number, number, number];
    }
  | { op: "release_item"; slot?: number; consume?: boolean }
  | { op: "mine"; phase: "start" | "abort" | "finish"; position: [number, number, number]; face: number }
  | { op: "attack" | "interact_actor" | "ride_actor"; runtime_id: string }
  | { op: "chat"; text: string };

export interface CommandResult<T = unknown> {
  result?: T;
  error?: string;
  id?: number | string;
  code?: string;
}

export interface BlockStatePayload {
  id: number;
  name: string;
  properties: Record<string, unknown>;
  boxes: number[][] | null;
  break_seconds?: number;
}
