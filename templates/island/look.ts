// Light presets for the island short: day and golden come from the shared engine (bridge/lights.ts, brand palette);
// night is new (moonlight: cool blue key from high side, deep plan-blue shade, the brand orange still reads).
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GRADES, GradeParams } from "../bridge/grade";
import type { Light } from "./story";

const NIGHT: LightPreset = {
  az: 110, el: 35,
  lit: [0.62, 0.74, 1.05], shade: [0.13, 0.15, 0.27], lift: [0.03, 0.05, 0.12], lambert: 0.35, sideK: 0.84, term: 0.15,
  charTint: [0.74, 0.8, 0.98], charShade: 0.82, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.8, 0.84, 1.0],
  blob: [0.5, 0.52, 0.62], actorShadow: false,
  top: "#0f1d3a", hor: "#2b4c7e", skyCurve: [0.0, 0.5, 0.6], fog: "#243f6a", fogNear: 40, fogFar: 420, sunDisc: "#f4e9d2",
  sunCol: "#c8d6ff", sunI: 1.2, sky: "#5a6f9a", ground: "#1f2a44", hemiI: 0.4,
  bias: -0.0004, normalBias: 0.02,
};
const NIGHT_LOOK: WorldLook = {
  sky: { c: ["#35558a", "#2b4c7e", "#1e3763", "#152a4f", "#0d1b38"], e: [0, 3, 8, 16, 40] },
  water: { near: "#1f3d66", mid: "#1a3459", far: "#2b4c7e", crest: "#8fb3d6", trough: "#0f2240", glint: "#e9eef8", shade: [0.55, 0.6, 0.78] },
  cloud: { lit: "#8fa3c8", mid: "#5f7499", shade: "#3a4a6e" },
  bounce: [0, 0, 0],
  sat: 1.0,
};
export const ILIGHTS: Record<Light, LightPreset> = { day: LIGHTS.day, golden: LIGHTS.golden, night: NIGHT };
export const ILOOK: Record<Light, WorldLook> = { day: LOOK.day, golden: LOOK.golden, night: NIGHT_LOOK };
const GRADE_NIGHT: GradeParams = {
  ky: [0, 0.09, 0.25, 0.55, 0.8, 0.93, 1],
  sat: [1.0, 1.05, 1.05],
  tintS: [0.03, -0.006], tintM: [0.012, -0.004], tintH: [0, 0],
  vig: [0.24, 0.38],
};
export const IGRADES: Record<Light, GradeParams> = { day: GRADES.day, golden: GRADES.golden, night: GRADE_NIGHT };
