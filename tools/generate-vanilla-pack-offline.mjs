import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const entityTexRoot = path.join(root, "apps/mcbe-rs-webui/public/mc-textures/entity");
const outDirs = [
  path.join(root, "apps/mcbe-rs-webui/public/vanilla-packs"),
  path.join(root, "apps/mcbe-rs-desktop/public/vanilla-packs"),
];

function pngDims(relPath) {
  const full = path.join(entityTexRoot, relPath);
  const buf = fs.readFileSync(full);
  if (buf.toString("hex", 0, 8) !== "89504e470d0a1a0a") {
    throw new Error(`Not a PNG: ${full}`);
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), full };
}

function humanoidBones(armWidth = 4, hatInflate = 0.5, raisedArms = false) {
  const armRot = raisedArms ? [-90, 0, 0] : undefined;
  return [
    { name: "waist", pivot: [0, 12, 0] },
    {
      name: "body",
      pivot: [0, 24, 0],
      parent: "waist",
      cubes: [{ origin: [-4, 12, -2], size: [8, 12, 4], uv: [16, 16] }],
    },
    {
      name: "head",
      pivot: [0, 24, 0],
      parent: "body",
      cubes: [{ origin: [-4, 24, -4], size: [8, 8, 8], uv: [0, 0] }],
    },
    {
      name: "hat",
      pivot: [0, 24, 0],
      parent: "head",
      cubes: [{ origin: [-4, 24, -4], size: [8, 8, 8], uv: [32, 0], inflate: hatInflate }],
    },
    {
      name: "rightArm",
      pivot: [-5, 22, 0],
      parent: "body",
      rotation: armRot,
      cubes: [{ origin: [-(4 + armWidth), 12, -armWidth / 2], size: [armWidth, 12, armWidth], uv: [40, 16] }],
    },
    { name: "rightItem", pivot: [-6, 15, 1], parent: "rightArm" },
    {
      name: "leftArm",
      pivot: [5, 22, 0],
      parent: "body",
      mirror: true,
      rotation: armRot,
      cubes: [{ origin: [4, 12, -armWidth / 2], size: [armWidth, 12, armWidth], uv: [40, 16] }],
    },
    { name: "leftItem", pivot: [6, 15, 1], parent: "leftArm" },
    {
      name: "rightLeg",
      pivot: [-1.9, 12, 0],
      parent: "body",
      cubes: [{ origin: [-3.9, 0, -2], size: [4, 12, 4], uv: [0, 16] }],
    },
    {
      name: "leftLeg",
      pivot: [1.9, 12, 0],
      parent: "body",
      mirror: true,
      cubes: [{ origin: [-0.1, 0, -2], size: [4, 12, 4], uv: [0, 16] }],
    },
  ];
}

function skeletonBones() {
  return [
    { name: "waist", pivot: [0, 12, 0] },
    {
      name: "body",
      pivot: [0, 24, 0],
      parent: "waist",
      cubes: [{ origin: [-4, 12, -2], size: [8, 12, 4], uv: [16, 16] }],
    },
    {
      name: "head",
      pivot: [0, 24, 0],
      parent: "body",
      cubes: [{ origin: [-4, 24, -4], size: [8, 8, 8], uv: [0, 0] }],
    },
    {
      name: "hat",
      pivot: [0, 24, 0],
      parent: "head",
      cubes: [{ origin: [-4, 24, -4], size: [8, 8, 8], uv: [32, 0], inflate: 0.5 }],
    },
    {
      name: "rightArm",
      pivot: [-5, 22, 0],
      parent: "body",
      cubes: [{ origin: [-6, 12, -1], size: [2, 12, 2], uv: [40, 16] }],
    },
    { name: "rightItem", pivot: [-6, 15, 1], parent: "rightArm" },
    {
      name: "leftArm",
      pivot: [5, 22, 0],
      parent: "body",
      mirror: true,
      cubes: [{ origin: [4, 12, -1], size: [2, 12, 2], uv: [40, 16] }],
    },
    {
      name: "rightLeg",
      pivot: [-2, 12, 0],
      parent: "body",
      cubes: [{ origin: [-3, 0, -1], size: [2, 12, 2], uv: [0, 16] }],
    },
    {
      name: "leftLeg",
      pivot: [2, 12, 0],
      parent: "body",
      mirror: true,
      cubes: [{ origin: [1, 0, -1], size: [2, 12, 2], uv: [0, 16] }],
    },
  ];
}

function villagerBones() {
  return [
    {
      name: "body",
      pivot: [0, 24, 0],
      cubes: [
        { origin: [-4, 12, -3], size: [8, 12, 6], uv: [16, 20] },
        { origin: [-4, 6, -3], size: [8, 18, 6], uv: [0, 38], inflate: 0.5 },
      ],
    },
    {
      name: "head",
      pivot: [0, 24, 0],
      parent: "body",
      cubes: [
        { origin: [-4, 24, -4], size: [8, 10, 8], uv: [0, 0] },
        { origin: [-1, 23, -6], size: [2, 4, 2], uv: [24, 0] },
      ],
    },
    {
      name: "arms",
      pivot: [0, 22, 0],
      parent: "body",
      rotation: [-42, 0, 0],
      cubes: [
        { origin: [-8, 14, -2], size: [4, 8, 4], uv: [44, 22] },
        { origin: [4, 14, -2], size: [4, 8, 4], uv: [44, 22], mirror: true },
        { origin: [-4, 14, -2], size: [8, 4, 4], uv: [40, 38] },
      ],
    },
    {
      name: "leg0",
      pivot: [-2, 12, 0],
      parent: "body",
      cubes: [{ origin: [-4, 0, -2], size: [4, 12, 4], uv: [0, 22] }],
    },
    {
      name: "leg1",
      pivot: [2, 12, 0],
      parent: "body",
      mirror: true,
      cubes: [{ origin: [0, 0, -2], size: [4, 12, 4], uv: [0, 22] }],
    },
  ];
}

const RAW_ACTORS = {
  "minecraft:player": {
    tex: "steve.png",
    hitWidth: 0.6,
    hitHeight: 1.8,
    bones: humanoidBones(4, 0.5, false),
  },
  "minecraft:pig": {
    tex: "pig/pig.png",
    copyAs: "pig.png",
    hitWidth: 0.9,
    hitHeight: 0.9,
    bones: [
      { name: "root", pivot: [0, 0, 0] },
      {
        name: "head",
        pivot: [0, 12, -6],
        parent: "root",
        cubes: [
          { origin: [-4, 8, -14], size: [8, 8, 8], uv: [0, 0] },
          { origin: [-2, 9, -15], size: [4, 3, 1], uv: [16, 16] },
        ],
      },
      {
        name: "body",
        pivot: [0, 13, 2],
        parent: "root",
        cubes: [{ origin: [-5, 7, -5], size: [10, 16, 8], uv: [28, 8], pivot: [0, 11, 2], rotation: [90, 0, 0] }],
      },
      { name: "leg0", pivot: [-3, 6, 7], parent: "root", cubes: [{ origin: [-5, 0, 5], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg1", pivot: [3, 6, 7], parent: "root", mirror: true, cubes: [{ origin: [1, 0, 5], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg2", pivot: [-3, 6, -5], parent: "root", cubes: [{ origin: [-5, 0, -7], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg3", pivot: [3, 6, -5], parent: "root", mirror: true, cubes: [{ origin: [1, 0, -7], size: [4, 6, 4], uv: [0, 16] }] },
    ],
  },
  "minecraft:cow": {
    tex: "cow/cow.png",
    copyAs: "cow.png",
    hitWidth: 0.9,
    hitHeight: 1.3,
    bones: [
      { name: "root", pivot: [0, 0, -1] },
      {
        name: "head",
        pivot: [0, 20, -8],
        parent: "root",
        cubes: [
          { origin: [-4, 16, -14], size: [8, 8, 6], uv: [0, 0] },
          { origin: [-5, 22, -12], size: [1, 3, 1], uv: [22, 0] },
          { origin: [4, 22, -12], size: [1, 3, 1], uv: [22, 0] },
        ],
      },
      {
        name: "body",
        pivot: [0, 19, 2],
        parent: "root",
        cubes: [{ origin: [-6, 11, -5], size: [12, 18, 10], uv: [18, 4], pivot: [0, 17, 2], rotation: [90, 0, 0] }],
      },
      { name: "leg0", pivot: [-4, 12, 7], parent: "root", cubes: [{ origin: [-6, 0, 5], size: [4, 12, 4], uv: [0, 16] }] },
      { name: "leg1", pivot: [4, 12, 7], parent: "root", mirror: true, cubes: [{ origin: [2, 0, 5], size: [4, 12, 4], uv: [0, 16] }] },
      { name: "leg2", pivot: [-4, 12, -6], parent: "root", cubes: [{ origin: [-6, 0, -7], size: [4, 12, 4], uv: [0, 16] }] },
      { name: "leg3", pivot: [4, 12, -6], parent: "root", mirror: true, cubes: [{ origin: [2, 0, -7], size: [4, 12, 4], uv: [0, 16] }] },
    ],
  },
  "minecraft:sheep": {
    tex: "sheep/sheep.png",
    hitWidth: 0.9,
    hitHeight: 1.3,
    bones: [
      { name: "root", pivot: [0, 0, 0] },
      {
        name: "head",
        pivot: [0, 18, -8],
        parent: "root",
        cubes: [
          { origin: [-3, 16, -14], size: [6, 6, 8], uv: [0, 0] },
          { origin: [-3, 16, -12], size: [6, 6, 6], uv: [0, 32], inflate: 0.6 },
        ],
      },
      {
        name: "body",
        pivot: [0, 19, 2],
        parent: "root",
        cubes: [
          { origin: [-4, 10, -5], size: [8, 16, 6], uv: [28, 8], pivot: [0, 15, 2], rotation: [90, 0, 0] },
          { origin: [-4, 10, -5], size: [8, 16, 6], uv: [28, 40], inflate: 1.75, pivot: [0, 15, 2], rotation: [90, 0, 0] },
        ],
      },
      { name: "leg0", pivot: [-3, 12, 7], parent: "root", cubes: [{ origin: [-5, 0, 5], size: [4, 12, 4], uv: [0, 16] }, { origin: [-5, 6, 5], size: [4, 6, 4], uv: [0, 48], inflate: 0.5 }] },
      { name: "leg1", pivot: [3, 12, 7], parent: "root", mirror: true, cubes: [{ origin: [1, 0, 5], size: [4, 12, 4], uv: [0, 16] }, { origin: [1, 6, 5], size: [4, 6, 4], uv: [0, 48], inflate: 0.5 }] },
      { name: "leg2", pivot: [-3, 12, -5], parent: "root", cubes: [{ origin: [-5, 0, -7], size: [4, 12, 4], uv: [0, 16] }, { origin: [-5, 6, -7], size: [4, 6, 4], uv: [0, 48], inflate: 0.5 }] },
      { name: "leg3", pivot: [3, 12, -5], parent: "root", mirror: true, cubes: [{ origin: [1, 0, -7], size: [4, 12, 4], uv: [0, 16] }, { origin: [1, 6, -7], size: [4, 6, 4], uv: [0, 48], inflate: 0.5 }] },
    ],
  },
  "minecraft:chicken": {
    tex: "chicken.png",
    copyAs: "chicken.png",
    hitWidth: 0.6,
    hitHeight: 0.8,
    bones: [
      { name: "body", pivot: [0, 8, 0], cubes: [{ origin: [-3, 4, -3], size: [6, 8, 6], uv: [0, 9], rotation: [90, 0, 0] }] },
      { name: "head", pivot: [0, 9, -4], cubes: [{ origin: [-2, 9, -6], size: [4, 6, 3], uv: [0, 0] }] },
      { name: "comb", pivot: [0, 9, -4], parent: "head", cubes: [{ origin: [-1, 9, -7], size: [2, 2, 2], uv: [14, 4] }] },
      { name: "beak", pivot: [0, 9, -4], parent: "head", cubes: [{ origin: [-2, 11, -8], size: [4, 2, 2], uv: [14, 0] }] },
      { name: "leg0", pivot: [-2, 5, 1], cubes: [{ origin: [-3, 0, -2], size: [3, 5, 3], uv: [26, 0] }] },
      { name: "leg1", pivot: [1, 5, 1], cubes: [{ origin: [0, 0, -2], size: [3, 5, 3], uv: [26, 0] }] },
      { name: "wing0", pivot: [-3, 11, 0], cubes: [{ origin: [-4, 7, -3], size: [1, 4, 6], uv: [24, 13] }] },
      { name: "wing1", pivot: [3, 11, 0], cubes: [{ origin: [3, 7, -3], size: [1, 4, 6], uv: [24, 13] }] },
    ],
  },
  "minecraft:wolf": {
    tex: "wolf/wolf.png",
    hitWidth: 0.6,
    hitHeight: 0.85,
    bones: [
      { name: "body", pivot: [0, 10, 2], cubes: [{ origin: [-3, 7, -3], size: [6, 9, 6], uv: [18, 14], pivot: [0, 10, 2], rotation: [90, 0, 0] }, { origin: [-4, 8, -7], size: [8, 6, 7], uv: [21, 0], pivot: [0, 10, -4], rotation: [90, 0, 0] }] },
      { name: "head", pivot: [0, 10.5, -7], cubes: [{ origin: [-3, 7.5, -11], size: [6, 6, 4], uv: [0, 0] }, { origin: [-1.5, 7.5, -14], size: [3, 3, 4], uv: [0, 10] }, { origin: [-3, 13.5, -9], size: [2, 2, 1], uv: [16, 14] }, { origin: [1, 13.5, -9], size: [2, 2, 1], uv: [16, 14] }] },
      { name: "tail", pivot: [0, 12, 8], rotation: [55, 0, 0], cubes: [{ origin: [-1, 4, 7], size: [2, 8, 2], uv: [9, 18] }] },
      { name: "leg0", pivot: [-1.5, 8, 7], cubes: [{ origin: [-2.5, 0, 6], size: [2, 8, 2], uv: [0, 18] }] },
      { name: "leg1", pivot: [1.5, 8, 7], cubes: [{ origin: [0.5, 0, 6], size: [2, 8, 2], uv: [0, 18] }] },
      { name: "leg2", pivot: [-1.5, 8, -4], cubes: [{ origin: [-2.5, 0, -5], size: [2, 8, 2], uv: [0, 18] }] },
      { name: "leg3", pivot: [1.5, 8, -4], cubes: [{ origin: [0.5, 0, -5], size: [2, 8, 2], uv: [0, 18] }] },
    ],
  },
  "minecraft:cat": {
    tex: "cat/tabby_tame.png",
    hitWidth: 0.6,
    hitHeight: 0.7,
    bones: [
      { name: "body", pivot: [0, 7, 1], cubes: [{ origin: [-2, 5, -7], size: [4, 16, 6], uv: [20, 0], pivot: [0, 8, 1], rotation: [90, 0, 0] }] },
      { name: "head", pivot: [0, 9, -9], cubes: [{ origin: [-2.5, 7, -12], size: [5, 4, 5], uv: [0, 0] }, { origin: [-1.5, 7, -13], size: [3, 2, 2], uv: [0, 24] }, { origin: [-2, 11, -9], size: [1, 1, 2], uv: [0, 10] }, { origin: [1, 11, -9], size: [1, 1, 2], uv: [6, 10] }] },
      { name: "leg0", pivot: [-1.1, 6, 5], cubes: [{ origin: [-2.1, 0, 4], size: [2, 6, 2], uv: [8, 13] }] },
      { name: "leg1", pivot: [1.1, 6, 5], cubes: [{ origin: [0.1, 0, 4], size: [2, 6, 2], uv: [8, 13] }] },
      { name: "leg2", pivot: [-1.2, 10, -5], cubes: [{ origin: [-2.2, 0, -6], size: [2, 10, 2], uv: [40, 0] }] },
      { name: "leg3", pivot: [1.2, 10, -5], cubes: [{ origin: [0.2, 0, -6], size: [2, 10, 2], uv: [40, 0] }] },
    ],
  },
  "minecraft:fox": {
    tex: "fox/fox.png",
    hitWidth: 0.6,
    hitHeight: 0.7,
    bones: [
      { name: "body", pivot: [0, 7.5, 3], cubes: [{ origin: [-3, 4, -3], size: [6, 11, 6], uv: [24, 15], pivot: [0, 7.5, 3], rotation: [90, 0, 0] }] },
      { name: "head", pivot: [0, 8, -3], cubes: [{ origin: [-4, 4, -9], size: [8, 6, 6], uv: [1, 5] }, { origin: [-2, 4, -12], size: [4, 2, 3], uv: [6, 18] }, { origin: [-4, 10, -8], size: [2, 2, 1], uv: [8, 1] }, { origin: [2, 10, -8], size: [2, 2, 1], uv: [15, 1] }] },
      { name: "tail", pivot: [0, 8, 9], rotation: [75, 0, 0], cubes: [{ origin: [-2, -1, 7], size: [4, 9, 5], uv: [30, 0] }] },
      { name: "leg0", pivot: [-2, 6, 6], cubes: [{ origin: [-3, 0, 5], size: [2, 6, 2], uv: [13, 24] }] },
      { name: "leg1", pivot: [2, 6, 6], cubes: [{ origin: [1, 0, 5], size: [2, 6, 2], uv: [4, 24] }] },
      { name: "leg2", pivot: [-2, 6, -1], cubes: [{ origin: [-3, 0, -2], size: [2, 6, 2], uv: [13, 24] }] },
      { name: "leg3", pivot: [2, 6, -1], cubes: [{ origin: [1, 0, -2], size: [2, 6, 2], uv: [4, 24] }] },
    ],
  },
  "minecraft:goat": {
    tex: "goat/goat.png",
    hitWidth: 0.9,
    hitHeight: 1.3,
    bones: [
      { name: "body", pivot: [0, 13, 0], cubes: [{ origin: [-4.5, 6, -7], size: [9, 11, 16], uv: [1, 1] }] },
      { name: "head", pivot: [0, 16, -8], cubes: [{ origin: [-2.5, 14, -14], size: [5, 7, 10], uv: [34, 46] }, { origin: [-2.5, 21, -10], size: [2, 7, 2], uv: [12, 55] }, { origin: [0.5, 21, -10], size: [2, 7, 2], uv: [12, 55] }] },
      { name: "leg0", pivot: [-3, 6, 6], cubes: [{ origin: [-4, 0, 5], size: [3, 6, 3], uv: [49, 29] }] },
      { name: "leg1", pivot: [2, 6, 6], cubes: [{ origin: [1, 0, 5], size: [3, 6, 3], uv: [36, 29] }] },
      { name: "leg2", pivot: [-3, 6, -5], cubes: [{ origin: [-4, 0, -6], size: [3, 6, 3], uv: [49, 2] }] },
      { name: "leg3", pivot: [2, 6, -5], cubes: [{ origin: [1, 0, -6], size: [3, 6, 3], uv: [35, 2] }] },
    ],
  },
  "minecraft:horse": {
    tex: "horse2/horse_brown.png",
    hitWidth: 1.4,
    hitHeight: 1.6,
    bones: [
      { name: "body", pivot: [0, 13, 9], cubes: [{ origin: [-5, 11, -11], size: [10, 10, 22], uv: [0, 32] }] },
      { name: "head", pivot: [0, 22, -9], rotation: [25, 0, 0], cubes: [{ origin: [-2, 16, -11], size: [4, 12, 7], uv: [0, 35] }, { origin: [-3, 28, -11], size: [6, 5, 7], uv: [0, 13] }, { origin: [-2, 28, -16], size: [4, 5, 5], uv: [0, 25] }] },
      { name: "leg0", pivot: [-3, 11, 9], cubes: [{ origin: [-5, 0, 7], size: [4, 11, 4], uv: [48, 21] }] },
      { name: "leg1", pivot: [3, 11, 9], mirror: true, cubes: [{ origin: [1, 0, 7], size: [4, 11, 4], uv: [48, 21] }] },
      { name: "leg2", pivot: [-3, 11, -9], cubes: [{ origin: [-5, 0, -11], size: [4, 11, 4], uv: [48, 21] }] },
      { name: "leg3", pivot: [3, 11, -9], mirror: true, cubes: [{ origin: [1, 0, -11], size: [4, 11, 4], uv: [48, 21] }] },
    ],
  },
  "minecraft:villager": {
    tex: "villager2/villager.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: villagerBones(),
  },
  "minecraft:villager_v2": {
    tex: "villager2/villager.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: villagerBones(),
  },
  "minecraft:wandering_trader": {
    tex: "wandering_trader.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: villagerBones(),
  },
  "minecraft:witch": {
    tex: "witch.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: [
      ...villagerBones(),
      {
        name: "hat",
        pivot: [-5, 34, -5],
        parent: "head",
        cubes: [
          { origin: [-5, 34, -5], size: [10, 2, 10], uv: [0, 64] },
          { origin: [-3.5, 36, -3.5], size: [7, 4, 7], uv: [0, 76] },
        ],
      },
    ],
  },
  "minecraft:iron_golem": {
    tex: "iron_golem.png",
    hitWidth: 1.4,
    hitHeight: 2.9,
    bones: [
      { name: "body", pivot: [0, 31, 0], cubes: [{ origin: [-9, 21, -6], size: [18, 12, 11], uv: [0, 40] }, { origin: [-4.5, 16, -3], size: [9, 5, 6], uv: [0, 70], inflate: 0.5 }] },
      { name: "head", pivot: [0, 31, -2], parent: "body", cubes: [{ origin: [-4, 33, -7.5], size: [8, 10, 8], uv: [0, 0] }, { origin: [-1, 32, -9.5], size: [2, 4, 2], uv: [24, 0] }] },
      { name: "rightArm", pivot: [-11, 31, 0], parent: "body", cubes: [{ origin: [-13, 3.5, -3], size: [4, 30, 6], uv: [60, 21] }] },
      { name: "leftArm", pivot: [11, 31, 0], parent: "body", cubes: [{ origin: [9, 3.5, -3], size: [4, 30, 6], uv: [60, 58] }] },
      { name: "leg0", pivot: [-4, 13, 0], cubes: [{ origin: [-7.5, 0, -3], size: [6, 16, 5], uv: [37, 0] }] },
      { name: "leg1", pivot: [5, 13, 0], mirror: true, cubes: [{ origin: [1.5, 0, -3], size: [6, 16, 5], uv: [60, 0] }] },
    ],
  },
  "minecraft:snow_golem": {
    tex: "snow_golem.png",
    hitWidth: 0.7,
    hitHeight: 1.9,
    bones: [
      { name: "piece2", pivot: [0, 0, 0], cubes: [{ origin: [-6, 0, -6], size: [12, 12, 12], uv: [0, 36] }] },
      { name: "piece1", pivot: [0, 11, 0], cubes: [{ origin: [-5, 11, -5], size: [10, 10, 10], uv: [0, 16] }] },
      { name: "head", pivot: [0, 20, 0], cubes: [{ origin: [-4, 20, -4], size: [8, 8, 8], uv: [0, 0] }] },
    ],
  },
  "minecraft:zombie": {
    tex: "zombie/zombie.png",
    copyAs: "zombie.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, true),
  },
  "minecraft:husk": {
    tex: "zombie/husk.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, true),
  },
  "minecraft:drowned": {
    tex: "zombie/drowned.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, true),
  },
  "minecraft:zombie_villager": {
    tex: "zombie_villager2/zombie-villager.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, true),
  },
  "minecraft:skeleton": {
    tex: "skeleton/skeleton.png",
    copyAs: "skeleton.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: skeletonBones(),
  },
  "minecraft:stray": {
    tex: "skeleton/stray.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: skeletonBones(),
  },
  "minecraft:wither_skeleton": {
    tex: "skeleton/wither_skeleton.png",
    hitWidth: 0.72,
    hitHeight: 2.4,
    bones: skeletonBones(),
  },
  "minecraft:creeper": {
    tex: "creeper/creeper.png",
    copyAs: "creeper.png",
    hitWidth: 0.6,
    hitHeight: 1.8,
    bones: [
      { name: "body", cubes: [{ origin: [-4, 6, -2], size: [8, 12, 4], uv: [16, 16] }] },
      { name: "head", pivot: [0, 18, 0], parent: "body", cubes: [{ origin: [-4, 18, -4], size: [8, 8, 8], uv: [0, 0] }] },
      { name: "leg0", pivot: [-2, 6, 4], parent: "body", cubes: [{ origin: [-4, 0, 2], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg1", pivot: [2, 6, 4], parent: "body", cubes: [{ origin: [0, 0, 2], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg2", pivot: [-2, 6, -4], parent: "body", cubes: [{ origin: [-4, 0, -6], size: [4, 6, 4], uv: [0, 16] }] },
      { name: "leg3", pivot: [2, 6, -4], parent: "body", cubes: [{ origin: [0, 0, -6], size: [4, 6, 4], uv: [0, 16] }] },
    ],
  },
  "minecraft:spider": {
    tex: "spider/spider.png",
    hitWidth: 1.4,
    hitHeight: 0.9,
    bones: [
      { name: "body0", pivot: [0, 9, -3], cubes: [{ origin: [-3, 6, -6], size: [6, 6, 6], uv: [0, 0] }] },
      { name: "body1", pivot: [0, 9, 9], cubes: [{ origin: [-5, 5, 3], size: [10, 8, 12], uv: [0, 12] }] },
      { name: "head", pivot: [0, 9, -3], cubes: [{ origin: [-4, 5, -11], size: [8, 8, 8], uv: [32, 4] }] },
      { name: "leg0", pivot: [-4, 9, 2], rotation: [0, 35, -35], cubes: [{ origin: [-19, 8, 1], size: [16, 2, 2], uv: [18, 0] }] },
      { name: "leg1", pivot: [4, 9, 2], rotation: [0, -35, 35], cubes: [{ origin: [3, 8, 1], size: [16, 2, 2], uv: [18, 0] }] },
      { name: "leg2", pivot: [-4, 9, 0], rotation: [0, 10, -30], cubes: [{ origin: [-19, 8, -1], size: [16, 2, 2], uv: [18, 0] }] },
      { name: "leg3", pivot: [4, 9, 0], rotation: [0, -10, 30], cubes: [{ origin: [3, 8, -1], size: [16, 2, 2], uv: [18, 0] }] },
    ],
  },
  "minecraft:cave_spider": {
    tex: "spider/cave_spider.png",
    hitWidth: 0.7,
    hitHeight: 0.5,
    bones: [
      { name: "body0", pivot: [0, 6, -2], cubes: [{ origin: [-2, 4, -4], size: [4, 4, 4], uv: [0, 0] }] },
      { name: "body1", pivot: [0, 6, 6], cubes: [{ origin: [-3.5, 3, 2], size: [7, 6, 8], uv: [0, 12] }] },
      { name: "head", pivot: [0, 6, -2], cubes: [{ origin: [-3, 3, -8], size: [6, 6, 6], uv: [32, 4] }] },
      { name: "leg0", pivot: [-3, 6, 1], rotation: [0, 30, -35], cubes: [{ origin: [-13, 5, 0], size: [10, 2, 2], uv: [18, 0] }] },
      { name: "leg1", pivot: [3, 6, 1], rotation: [0, -30, 35], cubes: [{ origin: [3, 5, 0], size: [10, 2, 2], uv: [18, 0] }] },
      { name: "leg2", pivot: [-3, 6, -1], rotation: [0, -15, -35], cubes: [{ origin: [-13, 5, -2], size: [10, 2, 2], uv: [18, 0] }] },
      { name: "leg3", pivot: [3, 6, -1], rotation: [0, 15, 35], cubes: [{ origin: [3, 5, -2], size: [10, 2, 2], uv: [18, 0] }] },
    ],
  },
  "minecraft:enderman": {
    tex: "enderman/enderman.png",
    hitWidth: 0.6,
    hitHeight: 2.9,
    bones: [
      { name: "body", pivot: [0, 38, 0], cubes: [{ origin: [-4, 26, -2], size: [8, 12, 4], uv: [32, 16] }] },
      { name: "head", pivot: [0, 38, 0], parent: "body", cubes: [{ origin: [-4, 38, -4], size: [8, 8, 8], uv: [0, 0] }, { origin: [-4, 38, -4], size: [8, 8, 8], uv: [0, 16], inflate: -0.3 }] },
      { name: "rightArm", pivot: [-5, 36, 0], parent: "body", cubes: [{ origin: [-6, 8, -1], size: [2, 30, 2], uv: [56, 0] }] },
      { name: "leftArm", pivot: [5, 36, 0], parent: "body", mirror: true, cubes: [{ origin: [4, 8, -1], size: [2, 30, 2], uv: [56, 0] }] },
      { name: "rightLeg", pivot: [-2, 26, 0], cubes: [{ origin: [-3, 0, -1], size: [2, 26, 2], uv: [56, 0] }] },
      { name: "leftLeg", pivot: [2, 26, 0], mirror: true, cubes: [{ origin: [1, 0, -1], size: [2, 26, 2], uv: [56, 0] }] },
    ],
  },
  "minecraft:slime": {
    tex: "slime/slime.png",
    hitWidth: 1.0,
    hitHeight: 1.0,
    bones: [
      {
        name: "cube",
        pivot: [0, 4, 0],
        cubes: [
          { origin: [-6, 2, -6], size: [12, 12, 12], uv: [0, 16] },
          { origin: [-8, 0, -8], size: [16, 16, 16], uv: [0, 0] },
          { origin: [-3.3, 10, -8.2], size: [3, 3, 2], uv: [32, 0] },
          { origin: [1.3, 10, -8.2], size: [3, 3, 2], uv: [32, 4] },
          { origin: [0, 5, -8.2], size: [2, 2, 2], uv: [32, 8] },
        ],
      },
    ],
  },
  "minecraft:magma_cube": {
    tex: "slime/magmacube.png",
    hitWidth: 1.0,
    hitHeight: 1.0,
    bones: [
      {
        name: "body",
        pivot: [0, 0, 0],
        cubes: [
          { origin: [-4, 0, -4], size: [8, 8, 8], uv: [0, 0] },
          { origin: [-2, 2, -2], size: [4, 4, 4], uv: [0, 16] },
        ],
      },
    ],
  },
  "minecraft:blaze": {
    tex: "blaze.png",
    hitWidth: 0.6,
    hitHeight: 1.8,
    bones: [
      { name: "head", pivot: [0, 20, 0], cubes: [{ origin: [-4, 16, -4], size: [8, 8, 8], uv: [0, 0] }] },
      {
        name: "sticks",
        pivot: [0, 12, 0],
        cubes: [
          { origin: [-7, 10, -7], size: [2, 8, 2], uv: [0, 16] },
          { origin: [5, 10, -7], size: [2, 8, 2], uv: [0, 16] },
          { origin: [-7, 10, 5], size: [2, 8, 2], uv: [0, 16] },
          { origin: [5, 10, 5], size: [2, 8, 2], uv: [0, 16] },
          { origin: [-5, 4, 0], size: [2, 8, 2], uv: [0, 16] },
          { origin: [3, 4, 0], size: [2, 8, 2], uv: [0, 16] },
          { origin: [0, 4, -5], size: [2, 8, 2], uv: [0, 16] },
          { origin: [0, 4, 3], size: [2, 8, 2], uv: [0, 16] },
        ],
      },
    ],
  },
  "minecraft:ghast": {
    tex: "ghast/ghast.png",
    hitWidth: 4.0,
    hitHeight: 4.0,
    bones: [
      { name: "body", pivot: [0, 24, 0], cubes: [{ origin: [-16, 12, -16], size: [32, 32, 32], uv: [0, 0] }] },
      { name: "leg0", pivot: [-8, 12, -8], cubes: [{ origin: [-9, 0, -9], size: [4, 14, 4], uv: [0, 0] }] },
      { name: "leg1", pivot: [8, 12, -8], cubes: [{ origin: [5, 0, -9], size: [4, 14, 4], uv: [0, 0] }] },
      { name: "leg2", pivot: [-8, 12, 8], cubes: [{ origin: [-9, 0, 5], size: [4, 14, 4], uv: [0, 0] }] },
      { name: "leg3", pivot: [8, 12, 8], cubes: [{ origin: [5, 0, 5], size: [4, 14, 4], uv: [0, 0] }] },
    ],
  },
  "minecraft:pillager": {
    tex: "pillager.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, false),
  },
  "minecraft:vindicator": {
    tex: "vindicator.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, false),
  },
  "minecraft:piglin": {
    tex: "piglin/piglin.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, false),
  },
  "minecraft:piglin_brute": {
    tex: "piglin/piglin_brute.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, false),
  },
  "minecraft:zombie_pigman": {
    tex: "piglin/zombie_piglin.png",
    hitWidth: 0.6,
    hitHeight: 1.9,
    bones: humanoidBones(4, 0.5, true),
  },
  "minecraft:warden": {
    tex: "warden/warden.png",
    hitWidth: 0.9,
    hitHeight: 2.9,
    bones: [
      { name: "body", pivot: [0, 21, 0], cubes: [{ origin: [-9, 13, -4], size: [18, 21, 11], uv: [0, 0] }] },
      { name: "head", pivot: [0, 34, 0], parent: "body", cubes: [{ origin: [-8, 34, -5], size: [16, 16, 10], uv: [0, 32] }] },
      { name: "rightArm", pivot: [-11, 31, 0], parent: "body", cubes: [{ origin: [-15, 6, -4], size: [8, 28, 8], uv: [44, 50] }] },
      { name: "leftArm", pivot: [11, 31, 0], parent: "body", cubes: [{ origin: [7, 6, -4], size: [8, 28, 8], uv: [0, 58] }] },
      { name: "leg0", pivot: [-5.9, 13, 0], cubes: [{ origin: [-9, 0, -3], size: [6, 13, 6], uv: [76, 48] }] },
      { name: "leg1", pivot: [5.9, 13, 0], cubes: [{ origin: [3, 0, -3], size: [6, 13, 6], uv: [76, 76] }] },
    ],
  },
  "minecraft:ender_dragon": {
    tex: "dragon/dragon.png",
    hitWidth: 4.0,
    hitHeight: 4.0,
    bones: [
      {
        name: "body",
        pivot: [0, 20, 8],
        cubes: [
          { origin: [-12, 12, -16], size: [24, 24, 64], uv: [0, 0] },
          { origin: [-1, 36, -10], size: [2, 6, 12], uv: [220, 53] },
          { origin: [-1, 36, 10], size: [2, 6, 12], uv: [220, 53] },
          { origin: [-1, 36, 30], size: [2, 6, 12], uv: [220, 53] },
        ],
      },
      {
        name: "head",
        pivot: [0, 22, -24],
        parent: "body",
        cubes: [
          { origin: [-8, 14, -38], size: [16, 16, 16], uv: [112, 30] },
          { origin: [-6, 14, -52], size: [12, 5, 16], uv: [176, 44] },
          { origin: [-6, 10, -52], size: [12, 4, 16], uv: [176, 65] },
          { origin: [-5, 30, -32], size: [2, 4, 6], uv: [0, 0] },
          { origin: [3, 30, -32], size: [2, 4, 6], uv: [0, 0], mirror: true },
        ],
      },
      {
        name: "wing0",
        pivot: [-12, 28, -6],
        parent: "body",
        cubes: [
          { origin: [-68, 26, -10], size: [56, 4, 4], uv: [112, 88] },
          { origin: [-68, 28, -6], size: [56, 1, 42], uv: [-56, 88] },
        ],
      },
      {
        name: "wing1",
        pivot: [12, 28, -6],
        parent: "body",
        mirror: true,
        cubes: [
          { origin: [12, 26, -10], size: [56, 4, 4], uv: [112, 88] },
          { origin: [12, 28, -6], size: [56, 1, 42], uv: [-56, 88] },
        ],
      },
      {
        name: "tail",
        pivot: [0, 22, 48],
        parent: "body",
        cubes: [
          { origin: [-5, 17, 48], size: [10, 10, 30], uv: [192, 104] },
        ],
      },
    ],
  },
  "minecraft:ender_crystal": {
    tex: "endercrystal/endercrystal.png",
    hitWidth: 2.0,
    hitHeight: 2.0,
    bones: [
      {
        name: "base",
        pivot: [0, 0, 0],
        cubes: [{ origin: [-12, 0, -12], size: [24, 8, 24], uv: [0, 16] }],
      },
      {
        name: "crystal",
        pivot: [0, 18, 0],
        rotation: [45, 45, 0],
        cubes: [
          { origin: [-8, 10, -8], size: [16, 16, 16], uv: [0, 0] },
          { origin: [-6, 12, -6], size: [12, 12, 12], uv: [32, 0] },
        ],
      },
    ],
  },
  "minecraft:wither": {
    tex: "wither_boss/wither.png",
    hitWidth: 0.9,
    hitHeight: 3.5,
    bones: [
      {
        name: "body",
        pivot: [0, 24, 0],
        cubes: [
          { origin: [-10, 24, -0.5], size: [20, 3, 3], uv: [0, 16] },
          { origin: [-2, 10, -0.5], size: [3, 14, 3], uv: [0, 22] },
          { origin: [-6, 13, -0.5], size: [11, 2, 2], uv: [24, 22] },
          { origin: [-6, 17, -0.5], size: [11, 2, 2], uv: [24, 22] },
          { origin: [-6, 21, -0.5], size: [11, 2, 2], uv: [24, 22] },
        ],
      },
      { name: "head", pivot: [0, 27, 0], cubes: [{ origin: [-4, 27, -4], size: [8, 8, 8], uv: [0, 0] }] },
      { name: "headLeft", pivot: [9, 25, 0], cubes: [{ origin: [6, 25, -3], size: [6, 6, 6], uv: [32, 0] }] },
      { name: "headRight", pivot: [-9, 25, 0], cubes: [{ origin: [-12, 25, -3], size: [6, 6, 6], uv: [32, 0] }] },
    ],
  },
  "minecraft:bee": {
    tex: "bee/bee.png",
    hitWidth: 0.7,
    hitHeight: 0.6,
    bones: [
      { name: "body", pivot: [0, 6, 0], cubes: [{ origin: [-3.5, 3, -5], size: [7, 7, 10], uv: [0, 0] }] },
      { name: "wing0", pivot: [-1.5, 10, -3], rotation: [0, -15, 25], cubes: [{ origin: [-10.5, 10, -3], size: [9, 0.2, 6], uv: [0, 18] }] },
      { name: "wing1", pivot: [1.5, 10, -3], mirror: true, rotation: [0, 15, -25], cubes: [{ origin: [1.5, 10, -3], size: [9, 0.2, 6], uv: [0, 18] }] },
    ],
  },
  "minecraft:squid": {
    tex: "squid.png",
    hitWidth: 0.8,
    hitHeight: 0.8,
    bones: [
      { name: "body", pivot: [0, 14, 0], cubes: [{ origin: [-6, 8, -6], size: [12, 16, 12], uv: [0, 0] }] },
      { name: "leg0", pivot: [-4, 8, -4], cubes: [{ origin: [-5, 0, -5], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg1", pivot: [4, 8, -4], cubes: [{ origin: [3, 0, -5], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg2", pivot: [-4, 8, 4], cubes: [{ origin: [-5, 0, 3], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg3", pivot: [4, 8, 4], cubes: [{ origin: [3, 0, 3], size: [2, 10, 2], uv: [48, 0] }] },
    ],
  },
  "minecraft:glow_squid": {
    tex: "glow_squid/glow_squid.png",
    hitWidth: 0.8,
    hitHeight: 0.8,
    bones: [
      { name: "body", pivot: [0, 14, 0], cubes: [{ origin: [-6, 8, -6], size: [12, 16, 12], uv: [0, 0] }] },
      { name: "leg0", pivot: [-4, 8, -4], cubes: [{ origin: [-5, 0, -5], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg1", pivot: [4, 8, -4], cubes: [{ origin: [3, 0, -5], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg2", pivot: [-4, 8, 4], cubes: [{ origin: [-5, 0, 3], size: [2, 10, 2], uv: [48, 0] }] },
      { name: "leg3", pivot: [4, 8, 4], cubes: [{ origin: [3, 0, 3], size: [2, 10, 2], uv: [48, 0] }] },
    ],
  },
  "minecraft:axolotl": {
    tex: "axolotl/axolotl_lucy.png",
    hitWidth: 0.75,
    hitHeight: 0.42,
    bones: [
      { name: "body", pivot: [0, 4, 0], cubes: [{ origin: [-4, 2, -5], size: [8, 4, 10], uv: [0, 11] }] },
      { name: "head", pivot: [0, 4, -5], cubes: [{ origin: [-4, 2, -10], size: [8, 5, 5], uv: [0, 1] }] },
      { name: "leg0", pivot: [-3.5, 2, 4], cubes: [{ origin: [-5, 0, 3], size: [3, 3, 2], uv: [2, 13] }] },
      { name: "leg1", pivot: [3.5, 2, 4], cubes: [{ origin: [2, 0, 3], size: [3, 3, 2], uv: [2, 13] }] },
      { name: "leg2", pivot: [-3.5, 2, -4], cubes: [{ origin: [-5, 0, -5], size: [3, 3, 2], uv: [2, 13] }] },
      { name: "leg3", pivot: [3.5, 2, -4], cubes: [{ origin: [2, 0, -5], size: [3, 3, 2], uv: [2, 13] }] },
    ],
  },
  "minecraft:frog": {
    tex: "frog/temperate_frog.png",
    hitWidth: 0.5,
    hitHeight: 0.55,
    bones: [
      { name: "body", pivot: [0, 3, 0], cubes: [{ origin: [-3.5, 1, -4], size: [7, 5, 9], uv: [3, 1] }] },
      { name: "head", pivot: [0, 6, -1], cubes: [{ origin: [-3.5, 5, -4], size: [7, 3, 5], uv: [23, 13] }] },
      { name: "leg0", pivot: [-3.5, 2, 3], cubes: [{ origin: [-5, 0, 1], size: [3, 3, 4], uv: [14, 25] }] },
      { name: "leg1", pivot: [3.5, 2, 3], cubes: [{ origin: [2, 0, 1], size: [3, 3, 4], uv: [0, 25] }] },
    ],
  },
  "minecraft:allay": {
    tex: "allay/allay.png",
    hitWidth: 0.6,
    hitHeight: 0.6,
    bones: [
      { name: "head", pivot: [0, 6, 0], cubes: [{ origin: [-2.5, 6, -2.5], size: [5, 5, 5], uv: [0, 0] }] },
      { name: "body", pivot: [0, 6, 0], cubes: [{ origin: [-1.5, 2, -1], size: [3, 4, 2], uv: [0, 10] }] },
    ],
  },
  "minecraft:phantom": {
    tex: "phantom.png",
    hitWidth: 0.9,
    hitHeight: 0.5,
    bones: [
      { name: "body", pivot: [0, 5, 0], cubes: [{ origin: [-3, 3, -5], size: [5, 3, 9], uv: [0, 8] }] },
      { name: "head", pivot: [0, 5, -5], cubes: [{ origin: [-4, 2, -10], size: [7, 3, 5], uv: [0, 0] }] },
      { name: "wing0", pivot: [-3, 5, -3], cubes: [{ origin: [-15, 4, -5], size: [12, 1, 9], uv: [23, 12] }] },
      { name: "wing1", pivot: [2, 5, -3], mirror: true, cubes: [{ origin: [2, 4, -5], size: [12, 1, 9], uv: [23, 12] }] },
    ],
  },
  "minecraft:armor_stand": {
    tex: "armor_stand.png",
    hitWidth: 0.5,
    hitHeight: 1.975,
    bones: [
      { name: "base", pivot: [0, 0, 0], cubes: [{ origin: [-6, 0, -6], size: [12, 1, 12], uv: [0, 32] }] },
      { name: "body", pivot: [0, 24, 0], cubes: [{ origin: [-6, 21, -1.5], size: [12, 3, 3], uv: [0, 26] }, { origin: [-3, 14, -1], size: [2, 7, 2], uv: [16, 0] }, { origin: [1, 14, -1], size: [2, 7, 2], uv: [48, 16] }, { origin: [-4, 12, -1], size: [8, 2, 2], uv: [0, 48] }] },
      { name: "head", pivot: [0, 24, 0], cubes: [{ origin: [-1, 24, -1], size: [2, 7, 2], uv: [0, 0] }] },
      { name: "leg0", pivot: [-2, 12, 0], cubes: [{ origin: [-3, 1, -1], size: [2, 11, 2], uv: [8, 0] }] },
      { name: "leg1", pivot: [2, 12, 0], cubes: [{ origin: [1, 1, -1], size: [2, 11, 2], uv: [40, 16] }] },
    ],
  },
  "minecraft:boat": {
    tex: "boat/boat_oak.png",
    hitWidth: 1.4,
    hitHeight: 0.455,
    bones: [
      {
        name: "body",
        pivot: [0, 4, 0],
        cubes: [
          { origin: [-9, 0, -14], size: [18, 3, 28], uv: [0, 0] },
          { origin: [-9, 3, -14], size: [2, 6, 28], uv: [0, 35] },
          { origin: [7, 3, -14], size: [2, 6, 28], uv: [0, 35] },
          { origin: [-7, 3, -14], size: [14, 6, 2], uv: [0, 19] },
          { origin: [-7, 3, 12], size: [14, 6, 2], uv: [0, 27] },
        ],
      },
    ],
  },
  "minecraft:minecart": {
    tex: "minecart.png",
    hitWidth: 0.98,
    hitHeight: 0.7,
    bones: [
      {
        name: "body",
        pivot: [0, 5, 0],
        cubes: [
          { origin: [-8, 1, -10], size: [16, 2, 20], uv: [0, 10] },
          { origin: [-8, 3, -10], size: [2, 8, 20], uv: [0, 0] },
          { origin: [6, 3, -10], size: [2, 8, 20], uv: [0, 0] },
          { origin: [-6, 3, -10], size: [12, 8, 2], uv: [0, 0] },
          { origin: [-6, 3, 8], size: [12, 8, 2], uv: [0, 0] },
        ],
      },
    ],
  },
};

const JA_JP_TRANSLATIONS = {
  "multiplayer.player.joined": "%1$s がゲームに参加しました",
  "multiplayer.player.left": "%1$s がゲームを退出しました",
  "chat.type.text": "<%1$s> %2$s",
  "chat.type.announcement": "[%1$s] %2$s",
  "chat.type.emote": "* %1$s %2$s",
  "chat.type.admin": "[%1$s: %2$s]",
  "commands.message.display.incoming": "%1$s のささやき: %2$s",
  "commands.message.display.outgoing": "%1$s へのささやき: %2$s",
  "death.attack.anvil": "%1$s は落下してきた金床に押しつぶされた",
  "death.attack.arrow": "%1$s は %2$s に射抜かれた",
  "death.attack.cactus": "%1$s はサボテンが刺さって死んだ",
  "death.attack.drown": "%1$s は溺れ死んだ",
  "death.attack.explosion": "%1$s は爆発に巻き込まれた",
  "death.attack.explosion.player": "%1$s は %2$s に爆破された",
  "death.attack.fall": "%1$s は地面に強く激突した",
  "death.attack.fallingBlock": "%1$s は落ちてきたブロックに押しつぶされた",
  "death.attack.fireball": "%1$s は %2$s に火だるまにされた",
  "death.attack.flyIntoWall": "%1$s は運動エネルギーを体験した",
  "death.attack.freeze": "%1$s は凍え死んだ",
  "death.attack.generic": "%1$s は死んだ",
  "death.attack.hotFloor": "%1$s は床が溶岩だと気づいた",
  "death.attack.inFire": "%1$s は炎に巻かれて死んだ",
  "death.attack.inWall": "%1$s は壁の中で窒息した",
  "death.attack.lava": "%1$s は溶岩遊泳を試みた",
  "death.attack.lightningBolt": "%1$s は雷に打たれた",
  "death.attack.magic": "%1$s は魔法で殺された",
  "death.attack.mob": "%1$s は %2$s に殺害された",
  "death.attack.onFire": "%1$s はこんがりと焼けた",
  "death.attack.outOfWorld": "%1$s は奈落の底へ落ちた",
  "death.attack.player": "%1$s は %2$s に殺害された",
  "death.attack.player.item": "%1$s は %2$s に %3$s で殺害された",
  "death.attack.sonicBoom": "%1$s は衝撃波で消し飛ばされた",
  "death.attack.starve": "%1$s は餓死した",
  "death.attack.sweetBerryBush": "%1$s はスイートベリーの茂みが刺さって死んだ",
  "death.attack.thorns": "%1$s は %2$s を傷つけようとして殺された",
  "death.attack.trident": "%1$s は %2$s に串刺しにされた",
  "death.attack.wither": "%1$s は衰弱して死んだ",
  "death.fell.accident.generic": "%1$s は高い所から落ちた",
  "death.fell.accident.ladder": "%1$s ははしごから落ちた",
  "death.fell.accident.vines": "%1$s はツタから滑り落ちた",
  "death.fell.killer": "%1$s は落ちる運命だった",
  "entity.player.name": "プレイヤー",
  "entity.pig.name": "ブタ",
  "entity.cow.name": "ウシ",
  "entity.sheep.name": "ヒツジ",
  "entity.chicken.name": "ニワトリ",
  "entity.wolf.name": "オオカミ",
  "entity.cat.name": "ネコ",
  "entity.fox.name": "キツネ",
  "entity.goat.name": "ヤギ",
  "entity.horse.name": "ウマ",
  "entity.villager.name": "村人",
  "entity.villager_v2.name": "村人",
  "entity.wandering_trader.name": "行商人",
  "entity.iron_golem.name": "アイアンゴーレム",
  "entity.snow_golem.name": "スノーゴーレム",
  "entity.zombie.name": "ゾンビ",
  "entity.husk.name": "ハスク",
  "entity.drowned.name": "ドラウンド",
  "entity.zombie_villager.name": "村人ゾンビ",
  "entity.skeleton.name": "スケルトン",
  "entity.stray.name": "ストレイ",
  "entity.wither_skeleton.name": "ウィザースケルトン",
  "entity.creeper.name": "クリーパー",
  "entity.spider.name": "クモ",
  "entity.cave_spider.name": "洞窟グモ",
  "entity.enderman.name": "エンダーマン",
  "entity.slime.name": "スライム",
  "entity.magma_cube.name": "マグマキューブ",
  "entity.blaze.name": "ブレイズ",
  "entity.ghast.name": "ガスト",
  "entity.witch.name": "ウィッチ",
  "entity.pillager.name": "ピリジャー",
  "entity.vindicator.name": "ヴィンディケーター",
  "entity.piglin.name": "ピグリン",
  "entity.piglin_brute.name": "ピグリンブルート",
  "entity.zombie_pigman.name": "ゾンビピグリン",
  "entity.warden.name": "ウォーデン",
  "entity.ender_dragon.name": "エンダードラゴン",
  "entity.ender_crystal.name": "エンドクリスタル",
  "entity.wither.name": "ウィザー",
  "entity.bee.name": "ミツバチ",
  "entity.squid.name": "イカ",
  "entity.glow_squid.name": "ヒカリイカ",
  "entity.axolotl.name": "ウーパールーパー",
  "entity.frog.name": "カエル",
  "entity.allay.name": "アレイ",
  "entity.phantom.name": "ファントム",
  "entity.armor_stand.name": "防具立て",
  "entity.boat.name": "ボート",
  "entity.minecart.name": "トロッコ",
};

const actors = {};
const copies = [];
for (const [kind, spec] of Object.entries(RAW_ACTORS)) {
  const { width, height, full } = pngDims(spec.tex);
  actors[kind] = {
    width,
    height,
    hitWidth: spec.hitWidth,
    hitHeight: spec.hitHeight,
    texture: `/mc-textures/entity/${spec.tex}`,
    bones: spec.bones,
  };
  if (spec.copyAs) {
    copies.push({ src: full, destName: spec.copyAs });
  }
}

const manifest = {
  version: 1,
  sources: {
    textures: ".local/default-textures/textures/entity",
  },
  actors,
};

for (const dir of outDirs) {
  fs.mkdirSync(dir, { recursive: true });
  for (const { src, destName } of copies) {
    fs.copyFileSync(src, path.join(dir, destName));
  }
  fs.writeFileSync(path.join(dir, "actors.json"), JSON.stringify(manifest));
  fs.writeFileSync(path.join(dir, "ja_JP.json"), JSON.stringify(JA_JP_TRANSLATIONS, null, 2));
}

console.log(`Generated ${Object.keys(actors).length} vanilla Bedrock actor definitions and ja_JP translations in webui & desktop.`);
