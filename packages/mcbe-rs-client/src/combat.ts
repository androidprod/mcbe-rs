import type {
  InventoryItem,
  PlayerInventory,
  RemoteActorPayload,
  StatusPayload,
} from "@mcbe-rs/api-types";
import type { McbeClient } from "./index";

export type CombatMode = "ender_dragon" | "pvp";

export type Vec3Tuple = readonly [number, number, number];

export interface BallisticAimResult {
  pitch: number;
  yaw: number;
  distance: number;
  flightTicks: number;
  predictedTarget: [number, number, number];
}

export interface CombatDecision {
  mode: CombatMode;
  phase:
    | "idle"
    | "dodging"
    | "healing"
    | "destroying_crystal"
    | "dragon_melee"
    | "dragon_ranged"
    | "pvp_melee"
    | "pvp_ranged"
    | "chasing"
    | "self_defense";
  targetId: string | null;
  targetKind: string | null;
  action: string;
  charging: "bow" | "food" | null;
}

export interface BedrockCombatOptions {
  mode: CombatMode;
  healAtHealth?: number;
  bowChargeMs?: number;
  eatDurationMs?: number;
  attackCooldownMs?: number;
  bowCooldownMs?: number;
  ignoreRuntimeIds?: string[];
  targetPlayerName?: string;
}

const WEAPON_RANK: Record<string, number> = {
  netherite_sword: 100,
  diamond_sword: 90,
  iron_sword: 75,
  stone_sword: 60,
  golden_sword: 50,
  wooden_sword: 45,
  netherite_axe: 85,
  diamond_axe: 80,
  iron_axe: 65,
  stone_axe: 52,
  wooden_axe: 40,
  trident: 82,
};

const FOOD_RANK: Record<string, number> = {
  enchanted_golden_apple: 100,
  golden_apple: 95,
  cooked_beef: 80,
  cooked_porkchop: 80,
  golden_carrot: 78,
  cooked_mutton: 70,
  cooked_salmon: 68,
  cooked_chicken: 65,
  bread: 55,
  baked_potato: 52,
  cooked_cod: 50,
  apple: 40,
  carrot: 35,
  melon_slice: 25,
};

function shortName(item: InventoryItem | null | undefined): string {
  if (!item?.name) return "";
  return item.name.startsWith("minecraft:")
    ? item.name.slice("minecraft:".length)
    : item.name;
}

export function distance3(a: Vec3Tuple, b: Vec3Tuple): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function actorCenter(actor: RemoteActorPayload): [number, number, number] {
  const height = actor.dimensions?.[1] ?? 1.8;
  return [actor.feet[0], actor.feet[1] + height * 0.5, actor.feet[2]];
}

export function aabbDistance3(eye: Vec3Tuple, actor: RemoteActorPayload): number {
  const width = actor.dimensions?.[0] ?? 0.9;
  const height = actor.dimensions?.[1] ?? 1.8;
  const hw = width * 0.5;
  const cx = Math.max(actor.feet[0] - hw, Math.min(actor.feet[0] + hw, eye[0]));
  const cy = Math.max(actor.feet[1], Math.min(actor.feet[1] + height, eye[1]));
  const cz = Math.max(actor.feet[2] - hw, Math.min(actor.feet[2] + hw, eye[2]));
  return Math.hypot(eye[0] - cx, eye[1] - cy, eye[2] - cz);
}

/** Convert a look vector `(from -> to)` into Bedrock `(pitch, yaw)` degrees. */
export function computeLookAngles(
  from: Vec3Tuple,
  target: Vec3Tuple,
): { pitch: number; yaw: number; distance: number } {
  const dx = target[0] - from[0];
  const dy = target[1] - from[1];
  const dz = target[2] - from[2];
  const horiz = Math.hypot(dx, dz);
  const distance = Math.hypot(horiz, dy);
  if (distance < 1e-6) {
    return { pitch: 0, yaw: 0, distance: 0 };
  }
  const rawYaw = (Math.atan2(-dx, dz) * 180) / Math.PI;
  const yaw = ((rawYaw % 360) + 360) % 360;
  const rawPitch = (Math.atan2(-dy, horiz) * 180) / Math.PI;
  const pitch = Math.max(-90, Math.min(90, rawPitch));
  return { pitch, yaw, distance };
}

/**
 * Solve iterative time-of-flight aim prediction for bows / projectiles
 * (`speed` in blocks/tick, `gravity` in blocks/tick^2, Bedrock defaults ~3.0 / 0.05).
 */
export function computeBallisticAim(
  fromEye: Vec3Tuple,
  targetCenter: Vec3Tuple,
  targetVel: Vec3Tuple = [0, 0, 0],
  speed = 3.0,
  gravity = 0.05,
): BallisticAimResult {
  const safeSpeed = Math.max(0.25, speed);
  let t = distance3(fromEye, targetCenter) / safeSpeed;
  for (let i = 0; i < 4; i++) {
    const px = targetCenter[0] + targetVel[0] * t;
    const py = targetCenter[1] + targetVel[1] * t;
    const pz = targetCenter[2] + targetVel[2] * t;
    t = Math.hypot(px - fromEye[0], py - fromEye[1], pz - fromEye[2]) / safeSpeed;
  }
  const predictedTarget: [number, number, number] = [
    targetCenter[0] + targetVel[0] * t,
    targetCenter[1] + targetVel[1] * t + 0.5 * gravity * t * t,
    targetCenter[2] + targetVel[2] * t,
  ];
  const angles = computeLookAngles(fromEye, predictedTarget);
  return {
    pitch: angles.pitch,
    yaw: angles.yaw,
    distance: angles.distance,
    flightTicks: t,
    predictedTarget,
  };
}

export function findBestWeaponSlot(inv: PlayerInventory | null | undefined, hotbarOnly = true): number | null {
  if (!inv) return null;
  const limit = hotbarOnly ? Math.min(9, inv.slots.length) : inv.slots.length;
  let bestSlot: number | null = null;
  let bestScore = 0;
  for (let i = 0; i < limit; i++) {
    const score = WEAPON_RANK[shortName(inv.slots[i])] ?? 0;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = i;
    }
  }
  return bestSlot;
}

export function findBestFoodSlot(inv: PlayerInventory | null | undefined, hotbarOnly = true): number | null {
  if (!inv) return null;
  const limit = hotbarOnly ? Math.min(9, inv.slots.length) : inv.slots.length;
  let bestSlot: number | null = null;
  let bestScore = 0;
  for (let i = 0; i < limit; i++) {
    const score = FOOD_RANK[shortName(inv.slots[i])] ?? 0;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = i;
    }
  }
  return bestSlot;
}

export function findBowAndArrowSlots(inv: PlayerInventory | null | undefined): {
  bowSlot: number | null;
  hasArrow: boolean;
} {
  if (!inv) return { bowSlot: null, hasArrow: false };
  let bowSlot: number | null = null;
  let hasArrow = false;
  for (let i = 0; i < inv.slots.length; i++) {
    const name = shortName(inv.slots[i]);
    if (i < 9 && (name === "bow" || name === "crossbow") && bowSlot === null) {
      bowSlot = i;
    }
    if (name === "arrow" || name === "tipped_arrow" || name === "spectral_arrow") {
      hasArrow = true;
    }
  }
  return { bowSlot, hasArrow };
}

export function findEmptyHotbarSlot(inv: PlayerInventory | null | undefined): number | null {
  if (!inv) return null;
  for (let i = 0; i < Math.min(9, inv.slots.length); i++) {
    if (!inv.slots[i]) return i;
  }
  return null;
}

export function computeHazardAvoidance(
  eye: Vec3Tuple,
  actors: readonly RemoteActorPayload[],
  radius = 7.0,
): { x: number; z: number } | null {
  let rx = 0;
  let rz = 0;
  let triggered = false;
  for (const actor of actors) {
    const cat = actor.category ?? "";
    const short = actor.kind.replace(/^minecraft:/, "");
    const isHazard =
      cat === "hazard" ||
      cat === "projectile" ||
      short === "dragon_fireball" ||
      short === "area_effect_cloud" ||
      short === "tnt" ||
      short === "arrow";
    if (!isHazard) continue;
    const dx = eye[0] - actor.feet[0];
    const dz = eye[2] - actor.feet[2];
    const dy = Math.abs(eye[1] - actor.feet[1]);
    const dist = Math.hypot(dx, dz);
    if (dist > radius || dy > 4.5) continue;
    triggered = true;
    if (cat === "projectile" && actor.velocity && Math.hypot(actor.velocity[0], actor.velocity[2]) > 0.2) {
      // Sidestep perpendicular to incoming arrow/fireball trajectory
      const vx = actor.velocity[0];
      const vz = actor.velocity[2];
      const cross = vx * dz - vz * dx;
      const sign = cross >= 0 ? 1 : -1;
      rx += -vz * sign;
      rz += vx * sign;
    } else if (dist > 0.05) {
      const weight = (radius - dist + 1) / dist;
      rx += dx * weight;
      rz += dz * weight;
    } else {
      rx += 1;
    }
  }
  if (!triggered) return null;
  const mag = Math.hypot(rx, rz);
  if (mag < 1e-4) return { x: 1, z: 0 };
  return { x: rx / mag, z: rz / mag };
}

/**
 * High-level API-driven Bedrock Combat AI client for Ender Dragon boss fights and PvP.
 * Operates exclusively through `McbeClient` (`WebSocket` / `HTTP` / `Tauri`).
 */
export class BedrockCombatClient {
  private readonly client: McbeClient;
  private options: Required<Omit<BedrockCombatOptions, "targetPlayerName">> & {
    targetPlayerName?: string;
  };
  private charging: {
    kind: "bow" | "food";
    slot: number;
    until: number;
    targetId: string | null;
  } | null = null;
  private lastAttackAt = 0;
  private lastShotAt = 0;
  private lastJumpAt = 0;
  private strafeSign = 1;
  private nextStrafeFlipAt = 0;
  private lastHotbarSlot: number | null = null;
  private running = false;

  constructor(client: McbeClient, options: BedrockCombatOptions) {
    this.client = client;
    this.options = {
      mode: options.mode,
      healAtHealth: options.healAtHealth ?? 11,
      bowChargeMs: options.bowChargeMs ?? 950,
      eatDurationMs: options.eatDurationMs ?? 1550,
      attackCooldownMs: options.attackCooldownMs ?? 220,
      bowCooldownMs: options.bowCooldownMs ?? 350,
      ignoreRuntimeIds: options.ignoreRuntimeIds ?? [],
      targetPlayerName: options.targetPlayerName,
    };
  }

  setMode(mode: CombatMode): void {
    this.options.mode = mode;
  }

  stop(): void {
    this.running = false;
  }

  private async ensureSlot(slot: number, inv: PlayerInventory | null | undefined): Promise<void> {
    if (inv?.selected === slot && this.lastHotbarSlot === slot) return;
    if (inv?.selected === slot && this.lastHotbarSlot === null) {
      this.lastHotbarSlot = slot;
      return;
    }
    this.lastHotbarSlot = slot;
    await this.client.sendCommand({ op: "select_hotbar", slot });
  }

  private async moveBackpackItemToHotbarIfNeeded(inv: PlayerInventory | null | undefined): Promise<void> {
    if (!inv) return;
    const empty = findEmptyHotbarSlot(inv);
    if (empty === null) return;
    if (findBestFoodSlot(inv, true) === null) {
      const bagFood = findBestFoodSlot(inv, false);
      if (bagFood !== null && bagFood >= 9) {
        await this.client.sendCommand({ op: "move_inventory", from: bagFood, to: empty });
        return;
      }
    }
    if (findBestWeaponSlot(inv, true) === null) {
      const bagWeapon = findBestWeaponSlot(inv, false);
      if (bagWeapon !== null && bagWeapon >= 9) {
        await this.client.sendCommand({ op: "move_inventory", from: bagWeapon, to: empty });
      }
    }
  }

  private async moveToward(
    eye: Vec3Tuple,
    goal: Vec3Tuple,
    aimAngles: { pitch: number; yaw: number },
    sprint: boolean,
    strafe = 0,
    sneak = false,
  ): Promise<void> {
    const dx = goal[0] - eye[0];
    const dz = goal[2] - eye[2];
    const mag = Math.hypot(dx, dz);
    let mx = mag > 0.05 ? dx / mag : 0;
    let mz = mag > 0.05 ? dz / mag : 0;
    if (strafe !== 0) {
      // Right-hand perpendicular vector in XZ
      const sx = -mz * strafe;
      const sz = mx * strafe;
      mx = mx * 0.7 + sx * 0.75;
      mz = mz * 0.7 + sz * 0.75;
      const norm = Math.max(1, Math.hypot(mx, mz));
      mx /= norm;
      mz /= norm;
    }
    await this.client.sendCommand({
      op: "drive",
      x: Math.max(-1, Math.min(1, mx)),
      z: Math.max(-1, Math.min(1, mz)),
      pitch: aimAngles.pitch,
      yaw: aimAngles.yaw,
      sprint: sprint && !sneak,
      sneak,
    });
  }

  private async stopMovement(pitch: number, yaw: number): Promise<void> {
    await this.client.sendCommand({
      op: "drive",
      x: 0,
      z: 0,
      pitch,
      yaw,
      sprint: false,
      sneak: false,
    });
  }

  /** Execute one observe -> decide -> act combat tick. */
  async step(now = Date.now()): Promise<CombatDecision> {
    const obs: StatusPayload = this.client.getObservation
      ? await this.client.getObservation()
      : await this.client.getStatus();

    const eye = obs.server_eye ?? (
      obs.predicted_feet
        ? [obs.predicted_feet[0], obs.predicted_feet[1] + 1.62, obs.predicted_feet[2]] as [number, number, number]
        : null
    );
    if (!obs.connected || obs.respawning || !eye) {
      this.charging = null;
      return {
        mode: this.options.mode,
        phase: "idle",
        targetId: null,
        targetKind: null,
        action: "waiting_for_session",
        charging: null,
      };
    }

    const actors = obs.actors ?? [];
    const inv = obs.inventory;
    await this.moveBackpackItemToHotbarIfNeeded(inv);

    if (now >= this.nextStrafeFlipAt) {
      this.strafeSign = this.strafeSign === 1 ? -1 : 1;
      this.nextStrafeFlipAt = now + 850;
    }

    const [curPitch, curYaw] = obs.rotation ?? [0, 0];
    const health = obs.vitals?.health ?? 20;
    const hunger = obs.vitals?.hunger ?? 20;

    // 1. Complete or maintain active bow/food charging state
    if (this.charging) {
      if (this.charging.kind === "food") {
        if (now >= this.charging.until) {
          const usedSlot = this.charging.slot;
          this.charging = null;
          await this.client.sendCommand({ op: "release_item", slot: usedSlot, consume: true });
          return {
            mode: this.options.mode,
            phase: "healing",
            targetId: null,
            targetKind: null,
            action: "consume_food",
            charging: null,
          };
        }
        const hazard = computeHazardAvoidance(eye, actors);
        if (hazard) {
          await this.client.sendCommand({
            op: "drive",
            x: hazard.x,
            z: hazard.z,
            pitch: curPitch,
            yaw: curYaw,
            sprint: false,
            sneak: false,
          });
        }
        return {
          mode: this.options.mode,
          phase: "healing",
          targetId: null,
          targetKind: null,
          action: "eating_food",
          charging: "food",
        };
      }

      // Bow charge tracking
      const target = actors.find((a) => a.runtime_id === this.charging?.targetId);
      if (!target) {
        const slot = this.charging.slot;
        this.charging = null;
        await this.client.sendCommand({ op: "release_item", slot, consume: false });
        return {
          mode: this.options.mode,
          phase: "idle",
          targetId: null,
          targetKind: null,
          action: "abort_bow_lost_target",
          charging: null,
        };
      }
      const aim = computeBallisticAim(
        eye,
        actorCenter(target),
        target.velocity ?? [0, 0, 0],
        3.0,
        0.05,
      );
      await this.client.sendCommand({ op: "look", pitch: aim.pitch, yaw: aim.yaw });
      if (now >= this.charging.until) {
        const slot = this.charging.slot;
        this.charging = null;
        this.lastShotAt = now;
        await this.client.sendCommand({ op: "release_item", slot, consume: false });
        return {
          mode: this.options.mode,
          phase: this.options.mode === "ender_dragon" ? "dragon_ranged" : "pvp_ranged",
          targetId: target.runtime_id,
          targetKind: target.kind,
          action: "release_bow_shot",
          charging: null,
        };
      }
      return {
        mode: this.options.mode,
        phase: this.options.mode === "ender_dragon" ? "dragon_ranged" : "pvp_ranged",
        targetId: target.runtime_id,
        targetKind: target.kind,
        action: "aiming_bow",
        charging: "bow",
      };
    }

    // 2. Survival reflex: dodge Dragon's Breath / Fireballs / Arrows
    const hazard = computeHazardAvoidance(eye, actors);
    if (hazard) {
      await this.client.sendCommand({
        op: "drive",
        x: hazard.x,
        z: hazard.z,
        pitch: curPitch,
        yaw: curYaw,
        sprint: true,
        sneak: false,
      });
      if (obs.on_ground && now - this.lastJumpAt > 600) {
        this.lastJumpAt = now;
        await this.client.sendCommand({ op: "jump" });
      }
      return {
        mode: this.options.mode,
        phase: "dodging",
        targetId: null,
        targetKind: null,
        action: "evade_hazard",
        charging: null,
      };
    }

    // 3. Heal when low HP or low hunger
    const foodSlot = findBestFoodSlot(inv, true);
    if (foodSlot !== null && (health <= this.options.healAtHealth || hunger <= 10)) {
      await this.ensureSlot(foodSlot, inv);
      await this.client.sendCommand({ op: "use_item", slot: foodSlot });
      this.charging = {
        kind: "food",
        slot: foodSlot,
        until: now + this.options.eatDurationMs,
        targetId: null,
      };
      return {
        mode: this.options.mode,
        phase: "healing",
        targetId: null,
        targetKind: null,
        action: "start_eating",
        charging: "food",
      };
    }

    const weaponSlot = findBestWeaponSlot(inv, true) ?? inv?.selected ?? 0;
    const { bowSlot, hasArrow } = findBowAndArrowSlots(inv);
    const canShootBow = bowSlot !== null && hasArrow && now - this.lastShotAt >= this.options.bowCooldownMs;

    if (this.options.mode === "ender_dragon") {
      // Phase A: Destroy all End Crystals first!
      const crystals = actors
        .filter((a) => a.category === "crystal" || a.kind === "minecraft:ender_crystal")
        .sort((a, b) => distance3(eye, actorCenter(a)) - distance3(eye, actorCenter(b)));

      const crystal = crystals[0];
      if (crystal) {
        const center = actorCenter(crystal);
        const reachDist = aabbDistance3(eye, crystal);
        const centerDist = distance3(eye, center);
        if (reachDist <= 5.5) {
          await this.ensureSlot(weaponSlot, inv);
          const aim = computeLookAngles(eye, center);
          await this.stopMovement(aim.pitch, aim.yaw);
          if (now - this.lastAttackAt >= this.options.attackCooldownMs) {
            this.lastAttackAt = now;
            await this.client.sendCommand({ op: "attack", runtime_id: crystal.runtime_id });
          }
          return {
            mode: "ender_dragon",
            phase: "destroying_crystal",
            targetId: crystal.runtime_id,
            targetKind: crystal.kind,
            action: "melee_crystal",
            charging: null,
          };
        }
        if (canShootBow && centerDist <= 72 && bowSlot !== null) {
          await this.ensureSlot(bowSlot, inv);
          const aim = computeBallisticAim(eye, center, [0, 0, 0], 3.0, 0.05);
          await this.stopMovement(aim.pitch, aim.yaw);
          await this.client.sendCommand({ op: "use_item", slot: bowSlot });
          this.charging = {
            kind: "bow",
            slot: bowSlot,
            until: now + this.options.bowChargeMs,
            targetId: crystal.runtime_id,
          };
          return {
            mode: "ender_dragon",
            phase: "destroying_crystal",
            targetId: crystal.runtime_id,
            targetKind: crystal.kind,
            action: "bow_crystal",
            charging: "bow",
          };
        }
        const aim = computeLookAngles(eye, center);
        await this.moveToward(eye, center, aim, true);
        return {
          mode: "ender_dragon",
          phase: "destroying_crystal",
          targetId: crystal.runtime_id,
          targetKind: crystal.kind,
          action: "approach_crystal",
          charging: null,
        };
      }

      // Phase B: Attack the Ender Dragon!
      const dragon = actors.find(
        (a) => a.category === "boss" || a.kind === "minecraft:ender_dragon",
      );
      if (dragon) {
        const center = actorCenter(dragon);
        const reachDist = aabbDistance3(eye, dragon);
        const centerDist = distance3(eye, center);
        if (reachDist <= 5.6) {
          await this.ensureSlot(weaponSlot, inv);
          const aim = computeLookAngles(eye, center);
          await this.moveToward(eye, center, aim, true, this.strafeSign * 0.4);
          if (obs.on_ground && now - this.lastJumpAt > 650) {
            this.lastJumpAt = now;
            await this.client.sendCommand({ op: "jump" });
          }
          if (now - this.lastAttackAt >= this.options.attackCooldownMs) {
            this.lastAttackAt = now;
            await this.client.sendCommand({ op: "attack", runtime_id: dragon.runtime_id });
          }
          return {
            mode: "ender_dragon",
            phase: "dragon_melee",
            targetId: dragon.runtime_id,
            targetKind: dragon.kind,
            action: "crit_melee_dragon",
            charging: null,
          };
        }
        const shouldCloseForMelee =
          centerDist <= 16 && Math.abs(dragon.feet[1] - (eye[1] - 1.62)) <= 4.5;
        if (!shouldCloseForMelee && canShootBow && centerDist <= 80 && bowSlot !== null) {
          await this.ensureSlot(bowSlot, inv);
          const aim = computeBallisticAim(eye, center, dragon.velocity ?? [0, 0, 0], 3.0, 0.05);
          await this.stopMovement(aim.pitch, aim.yaw);
          await this.client.sendCommand({ op: "use_item", slot: bowSlot });
          this.charging = {
            kind: "bow",
            slot: bowSlot,
            until: now + this.options.bowChargeMs,
            targetId: dragon.runtime_id,
          };
          return {
            mode: "ender_dragon",
            phase: "dragon_ranged",
            targetId: dragon.runtime_id,
            targetKind: dragon.kind,
            action: "bow_dragon",
            charging: "bow",
          };
        }
        const aim = computeLookAngles(eye, center);
        await this.moveToward(eye, center, aim, true);
        return {
          mode: "ender_dragon",
          phase: "chasing",
          targetId: dragon.runtime_id,
          targetKind: dragon.kind,
          action: "chase_dragon",
          charging: null,
        };
      }
    } else {
      // PvP mode: target enemy player (fallback to nearest hostile if testing)
      const ignored = new Set(this.options.ignoreRuntimeIds);
      const players = actors
        .filter(
          (a) =>
            !ignored.has(a.runtime_id) &&
            (a.category === "player" || a.kind === "minecraft:player"),
        )
        .sort((a, b) => aabbDistance3(eye, a) - aabbDistance3(eye, b));
      const enemy = players[0];
      if (enemy) {
        const center = actorCenter(enemy);
        const reachDist = aabbDistance3(eye, enemy);
        const centerDist = distance3(eye, center);

        if (reachDist <= 5.6 && centerDist <= 6.8) {
          await this.ensureSlot(weaponSlot, inv);
          const aim = computeLookAngles(eye, center);
          // PvP circle-strafe & spacing: hold ideal 2.6..3.3m range
          const forwardGoal: Vec3Tuple =
            reachDist < 1.8
              ? [eye[0] - (center[0] - eye[0]), center[1], eye[2] - (center[2] - eye[2])]
              : center;
          const shouldSprint = reachDist > 2.4;
          await this.moveToward(eye, forwardGoal, aim, shouldSprint, this.strafeSign * 0.85);
          if (obs.on_ground && reachDist <= 4.0 && now - this.lastJumpAt > 680) {
            this.lastJumpAt = now;
            await this.client.sendCommand({ op: "jump" });
          }
          if (now - this.lastAttackAt >= this.options.attackCooldownMs) {
            this.lastAttackAt = now;
            await this.client.sendCommand({ op: "attack", runtime_id: enemy.runtime_id });
          }
          return {
            mode: "pvp",
            phase: "pvp_melee",
            targetId: enemy.runtime_id,
            targetKind: enemy.kind,
            action: "strafe_crit_attack",
            charging: null,
          };
        }

        if (canShootBow && centerDist <= 56 && bowSlot !== null) {
          await this.ensureSlot(bowSlot, inv);
          const aim = computeBallisticAim(eye, center, enemy.velocity ?? [0, 0, 0], 3.0, 0.05);
          await this.stopMovement(aim.pitch, aim.yaw);
          await this.client.sendCommand({ op: "use_item", slot: bowSlot });
          this.charging = {
            kind: "bow",
            slot: bowSlot,
            until: now + this.options.bowChargeMs,
            targetId: enemy.runtime_id,
          };
          return {
            mode: "pvp",
            phase: "pvp_ranged",
            targetId: enemy.runtime_id,
            targetKind: enemy.kind,
            action: "bow_pvp",
            charging: "bow",
          };
        }

        const aim = computeLookAngles(eye, center);
        await this.moveToward(eye, center, aim, true);
        if (obs.walking_blocked && obs.on_ground && now - this.lastJumpAt > 450) {
          this.lastJumpAt = now;
          await this.client.sendCommand({ op: "jump" });
        }
        return {
          mode: "pvp",
          phase: "chasing",
          targetId: enemy.runtime_id,
          targetKind: enemy.kind,
          action: "sprint_chase_player",
          charging: null,
        };
      }
    }

    // 4. Close-quarters self-defense against nearby hostile mobs (e.g. Endermen)
    const nearbyHostile = actors
      .filter((a) => a.category === "hostile" && aabbDistance3(eye, a) <= 4.5)
      .sort((a, b) => aabbDistance3(eye, a) - aabbDistance3(eye, b))[0];
    if (nearbyHostile) {
      await this.ensureSlot(weaponSlot, inv);
      const aim = computeLookAngles(eye, actorCenter(nearbyHostile));
      await this.moveToward(eye, actorCenter(nearbyHostile), aim, true, this.strafeSign * 0.6);
      if (now - this.lastAttackAt >= this.options.attackCooldownMs) {
        this.lastAttackAt = now;
        await this.client.sendCommand({ op: "attack", runtime_id: nearbyHostile.runtime_id });
      }
      return {
        mode: this.options.mode,
        phase: "self_defense",
        targetId: nearbyHostile.runtime_id,
        targetKind: nearbyHostile.kind,
        action: "melee_hostile",
        charging: null,
      };
    }

    return {
      mode: this.options.mode,
      phase: "idle",
      targetId: null,
      targetKind: null,
      action: "patrol_wait",
      charging: null,
    };
  }

  /** Autonomous control loop over the API until stopped or `shouldStop` returns true. */
  async runLoop(opts?: {
    intervalMs?: number;
    maxTicks?: number;
    shouldStop?: (decision: CombatDecision) => boolean;
    onDecision?: (decision: CombatDecision, tick: number) => void;
  }): Promise<void> {
    const intervalMs = opts?.intervalMs ?? 80;
    const maxTicks = opts?.maxTicks ?? Infinity;
    this.running = true;
    for (let tick = 0; this.running && tick < maxTicks; tick++) {
      const decision = await this.step(Date.now());
      opts?.onDecision?.(decision, tick);
      if (opts?.shouldStop?.(decision)) {
        break;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    this.running = false;
  }
}
