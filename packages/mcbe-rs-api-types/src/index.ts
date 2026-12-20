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

export interface ActorPoseDto {
  runtime_id: string;
  feet: [number, number, number];
  velocity: [number, number, number];
  yaw: number;
  pitch: number;
  head_yaw: number;
  sneaking: boolean;
  swimming: boolean;
  gliding: boolean;
  on_fire: boolean;
  health?: number | null;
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
  | { type: "actors_updated"; actors: ActorPoseDto[] }
  | { type: "local_swing" }
  | { type: "time_updated"; time: number }
  | { type: "events_lagged"; skipped: number }
  | { type: "sub_chunks_received"; loaded_sub_chunks: number }
  | { type: "block_updated"; x: number; y: number; z: number; runtime_id: number; layer: number }
  | {
      type: "weather_changed";
      raining: boolean;
      thundering: boolean;
      rain_level: number;
      lightning_level: number;
    }
  | {
      type: "title_received";
      kind: string;
      text: string;
      fade_in_ticks: number;
      stay_ticks: number;
      fade_out_ticks: number;
    }
  | { type: "toast_received"; title: string; content: string }
  | {
      type: "sound_played";
      name: string;
      position: [number, number, number];
      volume: number;
      pitch: number;
    }
  | { type: "particle_spawned"; name: string; position: [number, number, number] }
  | { type: "block_break_progress"; position: [number, number, number]; action: "start" | "stop" | "update"; rate: number }
  | { type: "entity_hurt"; runtime_id: string }
  | { type: "entity_animated"; runtime_id: string; action: string }
  | {
      type: "boss_bar_updated";
      boss_unique_id: string;
      name: string | null;
      health_percent: number | null;
      removed: boolean;
    }
  | { type: "modal_form_requested"; form_id: number; form_json: string }
  | { type: "modal_forms_closed" }
  | {
      type: "container_opened";
      container_id: number;
      container_type: string;
      position: [number, number, number] | null;
    }
  | { type: "container_closed"; container_id: number }
  | {
      type: "container_data_updated";
      container_id: number;
      property_id: number;
      value: number;
    }
  | { type: "item_cooldown_started"; category: string; duration_ticks: number };

export type DefinitionSource = "vanilla" | "behavior_pack" | "resource_pack" | "server";

export interface TerrainPaletteEntry {
  name?: string;
  properties?: Record<string, unknown>;
  boxes?: number[][];
  outline_box?: number[] | null;
  visual_box?: number[] | null;
  hardness?: number;
  friction?: number;
  is_solid?: boolean;
  break_seconds?: number;
  source?: DefinitionSource;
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
  biome_palette?: string[];
  biomes?: number[];
  registry_size?: number;
}

export interface BossBarInfo {
  unique_id: string;
  name: string;
  health_percent: number;
  color?: number;
  overlay?: number;
}

export interface ScoreboardSidebarEntry {
  name: string;
  score: number;
}

export interface ScoreboardSidebarInfo {
  objective: string;
  label: string;
  entries: ScoreboardSidebarEntry[];
}

export interface WeatherInfo {
  raining: boolean;
  thundering: boolean;
  rain_level: number;
  lightning_level: number;
}

export interface ActiveEffectInfo {
  effect_id: number;
  name: string;
  amplifier: number;
  level: number;
  duration_ticks: number;
}

export interface OpenContainerInfo {
  open: boolean;
  id?: number;
  kind?: string;
  position?: [number, number, number] | null;
  transfer_pending?: boolean;
  slots?: (InventoryItem | null)[] | null;
  ui_slots?: Array<{
    slot: number;
    container_name: string;
    item: InventoryItem | null;
  }>;
  options?: unknown;
  properties?: Record<string, number>;
}

export interface StatusPayload {
  connected: boolean;
  phase?: string;
  respawning?: boolean;
  death_message?: string | null;
  rotation?: [number, number];
  loaded_sub_chunks?: number;
  server_eye?: [number, number, number] | null;
  predicted_feet?: [number, number, number] | null;
  on_ground?: boolean | null;
  sprinting?: boolean;
  sneaking?: boolean;
  swimming?: boolean;
  crawling?: boolean;
  gliding?: boolean;
  using_item?: boolean;
  walking_blocked?: boolean;
  drive_unavailable?: "initializing" | "numeric_block_ids" | "game_mode" | "flying" | null;
  may_fly?: boolean | null;
  flying?: boolean | null;
  flight_control?: boolean;
  can_mine?: boolean;
  can_place?: boolean;
  instant_mine?: boolean;
  adventure_blocks?: { place_on: string[]; destroy: string[] } | null;
  dimension?: number | null;
  game_mode?: string | null;
  player_box?: [number, number, number, number, number, number] | null;
  actors?: RemoteActorPayload[];
  vitals?: PlayerVitals | null;
  effects?: ActiveEffectInfo[];
  boss_bars?: BossBarInfo[];
  scoreboard_sidebar?: ScoreboardSidebarInfo | null;
  weather?: WeatherInfo | null;
  difficulty?: number | null;
  last_server_time?: number | null;
  daylight_cycle?: boolean;
  inventory?: PlayerInventory | null;
  inventory_revision?: number;
  open_container?: OpenContainerInfo | null;
  pending_form?: { form_id: number; form_json: string } | null;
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

export interface InventoryEnchantment {
  id: number;
  name: string;
  level: number;
}

export interface InventoryItem {
  runtime_id: number;
  name: string | null;
  block_name: string | null;
  count: number;
  damage?: number;
  max_damage?: number;
  custom_name?: string | null;
  enchanted?: boolean;
  enchantments?: InventoryEnchantment[];
}

export interface CreativeTakeResult {
  accepted: true;
  confirmed: true;
  request_id: number;
  creative_net_id: number;
  destination_slot: number;
  slot_item: InventoryItem;
}

export interface PlayerInventory {
  selected: number;
  slots: (InventoryItem | null)[];
  armor?: (InventoryItem | null)[];
  offhand?: InventoryItem | null;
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

export interface RemoteActorEquipment {
  main_hand?: string | null;
  offhand?: string | null;
  head?: string | null;
  torso?: string | null;
  legs?: string | null;
  feet?: string | null;
}

export interface RemoteActorPayload {
  runtime_id: string;
  name?: string | null;
  nametag?: string | null;
  uuid?: string | null;
  game_mode?: string | null;
  kind: string;
  category?: ActorCategory;
  feet: [number, number, number];
  velocity?: [number, number, number];
  yaw: number;
  pitch?: number;
  head_yaw?: number;
  health?: number | null;
  max_health?: number | null;
  scale?: number;
  baby?: boolean;
  sneaking?: boolean;
  sprinting?: boolean;
  swimming?: boolean;
  gliding?: boolean;
  on_fire?: boolean;
  charged?: boolean;
  sheared?: boolean;
  sitting?: boolean;
  tamed?: boolean;
  saddled?: boolean;
  invisible?: boolean;
  color_index?: number | null;
  variant?: number | null;
  mark_variant?: number | null;
  skin_id?: number | null;
  swell?: number | null;
  painting?: string | null;
  item_name?: string | null;
  item_block_name?: string | null;
  item_count?: number;
  equipment?: RemoteActorEquipment | null;
  skin_rgba_base64?: string | null;
  skin_revision?: number | null;
  skin_width?: number;
  skin_height?: number;
  slim_arms?: boolean;
  cape_rgba_base64?: string | null;
  cape_width?: number | null;
  cape_height?: number | null;
  skin_geometry_json?: string | null;
  skin_resource_patch_json?: string | null;
  dimensions?: [number, number];
  bounding_box?: [number, number, number, number, number, number];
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
  outline_box?: number[] | null;
  visual_box?: number[] | null;
  hardness?: number | null;
  friction?: number | null;
  is_solid?: boolean | null;
  requires_correct_tool?: boolean | null;
  light_dampening?: number | null;
  light_emission?: number | null;
  break_seconds?: number | null;
  source?: DefinitionSource | null;
  collision: string;
}

export type EquipTarget = "main_hand" | "offhand" | "head" | "torso" | "legs" | "feet";

export interface FriendWorldDto {
  source: "xbox_live" | "xbox_invite" | "lan";
  host_name: string;
  host_xuid?: string;
  world_name: string;
  player_count: number;
  max_players: number;
  version: string;
  protocol: number;
  transport: "nethernet_xbox" | "nethernet_lan" | "direct_server";
  nethernet_id?: string;
  pmsg_id?: string;
  handle_id?: string;
  direct_addr?: string;
  joinable: boolean;
  joinability?: string;
  invited?: boolean;
  invited_by?: string;
}

export interface FriendWorldsResponse {
  worlds: FriendWorldDto[];
  count: number;
  xbox_signed_in: boolean;
  xbox_error?: string | null;
}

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
  | { op: "list_friend_worlds"; include_lan?: boolean; lan_timeout_ms?: number }
  | {
      op: "join_friend_world";
      source?: "xbox_live" | "xbox_invite" | "lan";
      nethernet_id?: string;
      pmsg_id?: string;
      handle_id?: string;
      direct_addr?: string;
      query?: string;
      host_name?: string;
      world_name?: string;
    }
  | { op: "equip_armor"; slot: number; armor_slot?: "head" | "torso" | "legs" | "feet" }
  | { op: "equip_item"; slot?: number; item?: string; target?: EquipTarget; hotbar_slot?: number }
  | { op: "unequip_item"; target: Exclude<EquipTarget, "main_hand">; slot?: number }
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
  | { op: "use_station"; action: "anvil" | "grindstone" | "enchant" | "trade" | "stonecutter" | "smithing" | "loom"; destination_slot: number; option_id?: number; name?: string }
  | { op: "drive_vehicle"; forward: number; turn: number; pitch: number; yaw: number }
  | { op: "steer_glide"; pitch: number; yaw: number }
  | { op: "repeat_interact"; runtime_id: string; count: number; interval_ms?: number }
  | { op: "plan_path"; target: [number, number, number] }
  | { op: "navigate"; target?: [number, number, number] }
  | { op: "plan_path_3d"; target: [number, number, number] }
  | { op: "navigate_3d"; target?: [number, number, number] }
  | { op: "get_biome" | "request_sub_chunk"; position: [number, number, number] }
  | { op: "attack_nearest"; category?: "hostile" | "passive" | "player" | "boss" | "crystal"; cooldown_ms?: number; auto_equip?: boolean }
  | { op: "set_locomotion"; mode: "flight" | "swim" | "glide" | "crawl"; enabled: boolean }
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
  | { op: "request_chunk_radius"; radius: number }
  | { op: "select_hotbar"; slot: number }
  | { op: "move_inventory"; from: number; to: number }
  | { op: "place_block"; position: [number, number, number]; face: number; click: [number, number, number]; slot: number }
  | { op: "jump_place_block"; slot?: number }
  | {
      op: "use_item";
      slot?: number;
      position?: [number, number, number];
      face?: number;
      click?: [number, number, number];
    }
  | { op: "release_item"; slot?: number; consume?: boolean }
  | {
      op: "mine";
      phase?: "start" | "abort" | "finish";
      position?: [number, number, number];
      face?: number;
      aim?: boolean;
      enforce_reach?: boolean;
    }
  | { op: "attack"; runtime_id: string; enforce_reach?: boolean }
  | { op: "interact_actor" | "ride_actor"; runtime_id: string }
  | { op: "chat"; text: string }
  | { op: "load_packs"; paths: string[] }
  | { op: "get_packs" }
  | { op: "entity_hitbox"; kind: string }
  | { op: "level_block"; world_dir: string; position: [number, number, number]; dimension?: "overworld" | "nether" | "end" }
  | {
      op:
        | "get_camera_state"
        | "get_player_state"
        | "get_player_position"
        | "get_player_rotation"
        | "get_player_vitals"
        | "get_hotbar"
        | "get_container_contents"
        | "get_combat_state"
        | "get_player_list"
        | "get_world_info"
        | "get_time"
        | "get_weather"
        | "get_action_result"
        | "get_debug_state"
        | "get_input_state"
        | "get_movement_state"
        | "get_action_status"
        | "get_inventory_summary"
        | "get_player_status"
        | "get_navigation_status"
        | "cancel_all_actions";
    }
  | { op: "get_view_state"; max_distance?: number }
  | { op: "cancel_action"; action?: "all" | "mine" | "navigate" | "drive" | "use_item" | "track" | "interact" }
  | { op: "interact_block_at_view"; max_distance?: number; slot?: number }
  | { op: "get_entity_state"; runtime_id: string }
  | { op: "look_delta"; delta_pitch: number; delta_yaw: number }
  | { op: "set_input"; forward?: number; strafe?: number; jump?: boolean; sprint?: boolean; sneak?: boolean }
  | { op: "drive_local"; forward: number; strafe: number; pitch?: number; yaw?: number; sprint?: boolean; sneak?: boolean }
  | { op: "sprint" | "sneak"; enabled: boolean }
  | { op: "attack_at_view"; max_distance?: number; enforce_reach?: boolean }
  | { op: "interact_at_view"; max_distance?: number; slot?: number }
  | { op: "break_block_at_view"; max_distance?: number; phase?: "start" | "abort" | "finish"; aim?: boolean; enforce_reach?: boolean }
  | { op: "place_block_at_view"; slot?: number; max_distance?: number }
  | { op: "get_target_at_view" | "get_block_at_view"; max_distance?: number }
  | { op: "swap_inventory_slots"; slot_a: number; slot_b: number }
  | { op: "move_item"; from: number; to: number; count?: number }
  | { op: "open_container"; position: [number, number, number]; face?: number }
  | { op: "follow_entity"; runtime_id: string; min_distance?: number; max_distance?: number; sprint?: boolean }
  | { op: "avoid_obstacle"; distance?: number }
  | { op: "scan_area"; min: [number, number, number]; max: [number, number, number]; filter?: string; limit?: number }
  | { op: "set_camera_mode"; mode: "first_person" | "third_person_back" | "third_person_front" }
  | { op: "subscribe_events"; types?: string[]; since_seq?: number; limit?: number }
  | { op: "get_world_snapshot"; radius?: number; entity_radius?: number }
  | {
      op: "get_nearby_blocks";
      center?: [number, number, number];
      radius?: number;
      height?: number;
      filter?: string;
      only_mineable?: boolean;
      limit?: number;
    }
  | {
      op: "execute_sequence";
      steps: Record<string, unknown>[];
      stop_on_error?: boolean;
      step_delay_ms?: number;
      timeout_ms?: number;
    }
  | {
      op: "wait_until";
      condition:
        | "connected"
        | "initialized"
        | "on_ground"
        | "not_mining"
        | "mining_idle"
        | "navigation_idle"
        | "container_open"
        | "container_closed"
        | "item_count_at_least"
        | "health_at_least"
        | "health_at_most"
        | "near_position";
      item?: string;
      count?: number;
      value?: number;
      position?: [number, number, number];
      distance?: number;
      timeout_ms?: number;
      poll_interval_ms?: number;
    }
  | { op: "get_action_history"; limit?: number }
  | { op: "list_recipes"; limit?: number }
  | { op: "search_recipes"; query: string; limit?: number }
  | { op: "respawn" }
  | { op: "submit_form"; form_id: number; response_json: string }
  | { op: "cancel_form"; form_id: number }
  | { op: "get_creative_items"; category?: string; query?: string; limit?: number }
  | { op: "take_creative_item"; creative_net_id?: number; item?: string; destination_slot?: number; count?: number }
  | { op: "pick_block"; position: [number, number, number]; with_data?: boolean }
  | { op: "get_available_commands"; filter?: string };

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
  outline_box?: number[] | null;
  visual_box?: number[] | null;
  hardness?: number;
  friction?: number;
  is_solid?: boolean;
  requires_correct_tool?: boolean;
  light_dampening?: number;
  light_emission?: number;
  can_contain_liquid?: boolean;
  break_seconds?: number;
  source?: DefinitionSource;
  geometry_id?: string;
  culling_shape?: string;
}

export interface EntityHitboxPayload {
  kind: string;
  width: number;
  height: number;
  scale: number;
  half_width: number;
  effective_width: number;
  effective_height: number;
  visual_bounds?: [number, number, number, number, number, number];
  geometry_id?: string;
  source: DefinitionSource;
}
