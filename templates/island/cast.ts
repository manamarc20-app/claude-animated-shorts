// Who stands where in each shot of Case #001, and what they do. The Witness is in every 3D shot except the wide
// establishing ones; he never speaks, he reacts (IDENTITY.md section 3). Uses the shared cast engine (bridge/cast.ts).
import { castKit, CamInfo, Stage, CastWho } from "../bridge/cast";
import { WITNESS, townsfolk, Outfit, Expr, FrontOpts, Pen } from "../bridge/toon";
import { FPS, JAVA, ARCHI, GERALDTON, QUAY_Y, V3, Light } from "./story";

const { person, blob, lidAt } = castKit;
const SAILOR: Outfit = { jacket: "#2b3a55", pants: "#2b3a55", boots: "#1b1f2a", hat: "cap", cap: "#f4f1ea", buttons: "#d9dde0" };
const DECK_Y = 2.3;
const q = (v: number, n = 30) => Math.round(v * n) / n;
const front = { side: false, mirror: false };

type Spot = { who: CastWho; at: V3; fo: FrontOpts; scale?: number };
const W = (i: number): CastWho => ({ i: 900 + i, o: WITNESS, okey: "witness" });
const S = (i: number): CastWho => ({ i: 300 + i, o: SAILOR, okey: "sailor" });
const T = (i: number): CastWho => ({ i: 500 + i, o: townsfolk(i), okey: `folk${i % 6}` });
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** the falling notebook in the hook (yellow card tumbling down next to the Witness) */
const fxNotebook = (p: Pen) => {
  p.poly([[30, 20], [170, 20], [170, 210], [30, 210]], "#f2c230", 10);
  p.stroke([[140, 20], [140, 210]], 8);
};

export const stage = (id: number, t: number, cam: CamInfo, light: Light, ship: { pos: V3; yaw: number; cover: number }): Stage => {
  const out: Stage = { places: [], fx: [] };
  castKit.begin(cam, light === "night" ? "golden" : light);
  const spots: Spot[] = [];
  const blinkW = (k = 0) => lidAt(t, 900 + k);
  switch (id) {
    case 1: { // hook: Witness on a rock, shock; the notebook slips at 2.5 s
      const drop = t > 2.5;
      spots.push({ who: W(0), at: add(ARCHI, [-30.2, 1.15, 86]), fo: { mode: "stand", expr: "shock", prop: drop ? null : "notebook", blink: t < 0.8 ? blinkW() : 0, facing: 1, look: 1 } });
      if (drop) {
        const u = Math.min(1, (t - 2.5) / 0.5);
        out.fx.push({ key: "nbFall", cw: 200, ch: 230, draw: fxNotebook, x: ARCHI[0] - 29.6, y: 2.3 - 1.0 * u * u, z: ARCHI[2] + 86.3, w: 0.3, h: 0.35, rot: q(u * 2.2) });
      }
      break;
    }
    case 2: { // Java harbour, people hurrying along the quay; Witness among them, still
      for (let i = 0; i < 14; i++) {
        const dir = i % 2 ? 1 : -1, x = -30 + ((i * 7.3 + dir * t * 1.6) % 60 + 60) % 60, z = -7 - (i % 4) * 2.2;
        spots.push({ who: i % 3 === 0 ? S(i) : T(i), at: add(JAVA, [x, QUAY_Y, z]), fo: { mode: "stroll", phase: q(((t * 0.9 + i * 0.37) % 1)), expr: (["nervous", "stern", "neutral"] as Expr[])[i % 3], blink: lidAt(t, 500 + i) } });
      }
      spots.push({ who: W(0), at: add(JAVA, [-9, QUAY_Y, -6]), fo: { mode: "stand", expr: "neutral", prop: "notebook", blink: blinkW() } });
      break;
    }
    case 3: { // the minesweeper alone: Witness on the quay past the bow
      spots.push({ who: W(0), at: add(JAVA, [26, QUAY_Y, -5.5]), fo: { mode: "stand", expr: t > 17.3 ? "sigh" : "neutral", prop: "notebook", blink: blinkW(), facing: -1 } });
      spots.push({ who: S(1), at: add(JAVA, [-6, DECK_Y, 1.5]), fo: { mode: "stand", expr: "nervous", blink: lidAt(t, 301) } });
      break;
    }
    case 4: { // planes overhead: Witness on the stern, doubt, looking up at them
      spots.push({ who: W(0), at: add(JAVA, [-18, DECK_Y, 1.2]), fo: { mode: "stand", expr: t > 20.2 ? "doubt" : "neutral", prop: "notebook", blink: blinkW(), headTilt: -6, look: 1, facing: 1 } });
      spots.push({ who: S(2), at: add(JAVA, [-13, DECK_Y, -1.8]), fo: { mode: "stand", expr: "shock", blink: lidAt(t, 302) } });
      break;
    }
    case 5: { // the crew walks off with axes, calm; Witness watches from the quay
      for (let i = 0; i < 5; i++) {
        const x = -2 + i * 1.6 - (t - 22.85) * 1.4, z = -7.2 - (i % 2) * 1.3;
        spots.push({ who: S(10 + i), at: add(JAVA, [x, QUAY_Y, z]), fo: { mode: "stroll", phase: q(((t * 0.8 + i * 0.3) % 1)), expr: "neutral", prop: ["hammer", 0.15], blink: lidAt(t, 310 + i) } });
      }
      spots.push({ who: W(0), at: add(JAVA, [5.5, QUAY_Y, -9.5]), fo: { mode: "stand", expr: "doubt", prop: "notebook", blink: blinkW(), facing: -1 } });
      break;
    }
    case 6: { // foliage goes on: sailors on deck, Witness on a rock, sigh
      for (let i = 0; i < 3; i++) {
        const x = 8 - i * 7, cz = Math.cos(ship.yaw), sz = Math.sin(ship.yaw);
        if (ship.cover < 0.25 + i * 0.25) spots.push({ who: S(20 + i), at: [ship.pos[0] + x * cz, DECK_Y, ship.pos[2] - x * sz + (i - 1) * 1.2], fo: { mode: "stand", expr: "neutral", prop: ["hammer", (t * 2 + i) % 1], blink: lidAt(t, 320 + i) } });
      }
      spots.push({ who: W(0), at: add(ARCHI, [30, 1.15, 40]), fo: { mode: "stand", expr: t > 28.5 ? "sigh" : "neutral", prop: "notebook", blink: blinkW(), facing: -1 } });
      break;
    }
    case 8: { // night sailing: Witness on a rock, side glance to the camera
      spots.push({ who: W(0), at: add(ARCHI, [-18.2, 1.15, 86.5]), fo: { mode: "stand", expr: "glance", prop: "notebook", blink: blinkW(), facing: 1, look: -1 } });
      break;
    }
    case 10: { // dawn at Geraldton: dockers stare at the island parking at the quay; Witness closes the notebook, looks at us
      for (let i = 0; i < 7; i++) {
        spots.push({ who: T(i + 20), at: add(GERALDTON, [-20 + i * 3.4, QUAY_Y, -7.5 - (i % 3) * 1.6]), fo: { mode: "stand", expr: t > 50.5 ? "shock" : "neutral", blink: lidAt(t, 520 + i), facing: i % 2 ? 1 : -1 } });
      }
      const closed = t > 55.9;
      spots.push({ who: W(0), at: add(GERALDTON, [15, QUAY_Y, -5]), fo: { mode: "stand", expr: t > 56.3 ? "glance" : "smile", prop: closed ? "notebook" : "notebookOpen", blink: blinkW(), facing: 1, look: t > 56.3 ? 0 : -1 } });
      break;
    }
  }
  for (const sp of spots) {
    const [x, y, z] = sp.at;
    out.places.push(person(cam, sp.who, x, y, z, front, sp.fo, {}, sp.scale ?? 1));
    blob(out, x, y, z, sp.scale ?? 1);
  }
  void FPS;
  return out;
};
