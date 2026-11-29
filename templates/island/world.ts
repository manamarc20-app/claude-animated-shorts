// The whole Case #001 world as one three.js scene: open sea, an archipelago, the Java harbour, the Geraldton quay,
// the minesweeper (with its foliage cover 0..1), enemy planes, horizon smoke and the cast. update(id, f, cam) poses
// everything for shot `id` at frame f (pure function of id + f). Shared engine: bridge/ (shade, ink, paint, cast, toon).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, leafMat, barkMat } from "../bridge/build";
import { ctex, stoneHD, cobbleHD, waterNear, waterFar, cloudHD, beam } from "../bridge/paint";
import { Pen, fxContact } from "../bridge/toon";
import { TONE, CHAR, LFB, twoTone, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { BRAND_STYLES, BRAND_3D } from "../bridge/brand";
import { Pool, Actor, Fx } from "../bridge/cast";
import { ILIGHTS, ILOOK } from "./look";
import { FPS, SHOTS, ShotDef, V3, ISLANDS, JAVA, GERALDTON, ARCHI, QUAY_Y, camAt, shipAt, smooth, clamp01 } from "./story";
import { stage } from "./cast";
import { LightPreset } from "../bridge/lights";

// ---------------- small geometry helpers ----------------
const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const M4 = (p: THREE.Vector3, rotY = 0, s: THREE.Vector3 = V(1, 1, 1)) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rotY), s);
const prism = (w: number, d: number, h: number) => { // gable roof along x, ridge at y = h, eaves at y = 0
  const g = new THREE.BufferGeometry(), x = w / 2, z = d / 2;
  const p = [-x, 0, z, x, 0, z, x, h, 0, -x, 0, z, x, h, 0, -x, h, 0, x, 0, -z, -x, 0, -z, -x, h, 0, x, 0, -z, -x, h, 0, x, h, 0,
    -x, 0, -z, -x, 0, z, -x, h, 0, x, 0, z, x, 0, -z, x, h, 0];
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  return g;
};
const discTex = () => ctex("moonDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 56, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const smokeTex = () => ctex("smokeIsl", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#5f5d66"], [150, 120, 70, "#73717a"], [170, 165, 55, "#5f5d66"], [120, 100, 50, "#86848c"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

// ---------------- the minesweeper ----------------
const SHIP_L = 44, SHIP_B = 7.6, DECK_Y = 2.3;
/** hull plan outline (x along the keel, bow at +x) */
const hullShape = () => {
  const s = new THREE.Shape(), h = SHIP_L / 2, b = SHIP_B / 2;
  s.moveTo(-h, -b * 0.85); s.lineTo(h * 0.55, -b); s.quadraticCurveTo(h * 0.92, -b * 0.75, h, 0);
  s.quadraticCurveTo(h * 0.92, b * 0.75, h * 0.55, b); s.lineTo(-h, b * 0.85); s.quadraticCurveTo(-h - 1.2, 0, -h, -b * 0.85);
  return s;
};
class Ship {
  group = new THREE.Group();
  private leaves: THREE.InstancedMesh;
  private leafSpots: { p: THREE.Vector3; s: number; k: number }[] = [];
  private palms!: THREE.Group; private wake!: THREE.Mesh;
  private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion();
  constructor(parent: THREE.Object3D) {
    const b = new Batch(), G = this.group;
    const grey = lam("shipGrey", () => ({ color: "#7d8794" })), dark = lam("shipDark", () => ({ color: "#3d414c" }));
    const red = lam("shipRed", () => ({ color: "#8a3b32" })), deck = lam("shipDeck", () => ({ map: beam() })), wood = lam("shipWood", () => ({ color: "#a07c5c" }));
    const hull = new THREE.ExtrudeGeometry(hullShape(), { depth: DECK_Y + 1.2, bevelEnabled: false, curveSegments: 10 });
    hull.rotateX(-Math.PI / 2); hull.translate(0, -1.2, 0);
    b.add(hull, grey);
    const wl = new THREE.ExtrudeGeometry(hullShape(), { depth: 0.5, bevelEnabled: false, curveSegments: 10 }); // boot-top band at the waterline
    wl.rotateX(-Math.PI / 2); wl.scale(1.01, 1, 1.02); wl.translate(0, -0.25, 0);
    b.add(wl, red);
    const dk = new THREE.ShapeGeometry(hullShape(), 10); dk.rotateX(-Math.PI / 2); dk.scale(0.97, 1, 0.94); dk.translate(0, DECK_Y + 0.02, 0);
    b.add(dk, deck);
    // superstructure: bridge block, wheelhouse, funnel, mast, bow gun, boats
    b.add(boxGeo(V(-1, DECK_Y, -2.4), V(7, DECK_Y + 2.6, 2.4), 0, false), grey);
    b.add(boxGeo(V(1.5, DECK_Y + 2.6, -1.8), V(6, DECK_Y + 4.6, 1.8), 0, false), grey);
    b.add(boxGeo(V(4.4, DECK_Y + 3.6, -1.82), V(6.02, DECK_Y + 4.2, 1.82), 0, false), dark); // bridge windows band
    const fun = new THREE.CylinderGeometry(1.0, 1.15, 4.2, 16); fun.translate(-4, DECK_Y + 2.1, 0); b.add(fun, grey);
    const funTop = new THREE.CylinderGeometry(1.02, 1.02, 0.6, 16); funTop.translate(-4, DECK_Y + 4.0, 0); b.add(funTop, dark);
    const mast = new THREE.CylinderGeometry(0.16, 0.2, 11, 8); mast.translate(4, DECK_Y + 5.5, 0); b.add(mast, dark);
    const yard = new THREE.CylinderGeometry(0.08, 0.08, 4.2, 6); yard.rotateX(Math.PI / 2); yard.translate(4, DECK_Y + 8.6, 0); b.add(yard, dark);
    b.add(boxGeo(V(12.5, DECK_Y, -0.9), V(14.3, DECK_Y + 0.9, 0.9)), dark);
    const gun = new THREE.CylinderGeometry(0.14, 0.14, 3.0, 8); gun.rotateZ(Math.PI / 2); gun.translate(15.4, DECK_Y + 0.75, 0); b.add(gun, dark);
    b.add(boxGeo(V(-14, DECK_Y, -3.4), V(-9, DECK_Y + 0.25, -2.6)), dark); // minesweeping gear rails at the stern
    for (const z of [-2.6, 2.6]) b.add(boxGeo(V(-7.5, DECK_Y + 0.6, z - 0.7), V(-4.5, DECK_Y + 1.3, z + 0.7)), wood); // boats
    b.build(G);
    // foliage cover: leaf lobes over the whole ship (deck, superstructure, mast, hull sides), grown in order
    const r = rnd(7), spots = this.leafSpots;
    const push = (x: number, y: number, z: number, s: number) => spots.push({ p: V(x, y, z), s, k: 0 });
    for (let i = 0; i < 26; i++) { const x = -21 + i * 1.65; for (const z of [-2.6, 0, 2.6]) push(x + r() * 0.8, DECK_Y + 1.1 + r() * 0.8, z * (x > 17 ? 0.4 : 1) + (r() - 0.5), 1.6 + r() * 0.9); }
    for (let i = 0; i < 16; i++) { const x = -20 + i * 2.6; for (const z of [-1, 1]) push(x + r(), 0.9 + r() * 0.8, z * (SHIP_B / 2 + 0.3) * (x > 16 ? 0.6 : 1), 1.4 + r() * 0.6); }
    for (let i = 0; i < 10; i++) push(-1 + r() * 8, DECK_Y + 3.0 + r() * 2.5, (r() - 0.5) * 4, 1.8 + r() * 0.8);
    for (let i = 0; i < 6; i++) push(-4 + (r() - 0.5) * 1.5, DECK_Y + 3 + i * 0.6, (r() - 0.5) * 1.5, 1.4 + r() * 0.5);
    for (let i = 0; i < 8; i++) push(4 + (r() - 0.5) * 1.2, DECK_Y + 4 + i * 0.95, (r() - 0.5) * 1.2, 1.0 + r() * 0.5);
    spots.forEach((s) => { s.k = clamp01((s.p.x + 22) / 44 * 0.6 + r() * 0.4); }); // grows roughly bow-ward with noise
    spots.forEach((s) => { s.s *= 0.8; });
    this.leaves = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), leafMat(1), spots.length);
    this.leaves.castShadow = true; this.leaves.receiveShadow = true; this.leaves.frustumCulled = false;
    G.add(this.leaves);
    // palms planted in the cover: the silhouette that says "island", not "pile of bushes"
    const pb = new Batch();
    for (const [x, z, h, l, d, sd] of [[-8, 1.5, 9, 0.3, 2.4, 11], [6, -1.2, 11, 0.22, -0.6, 12], [15, 1.0, 7.5, 0.35, 0.3, 13], [-16, -1.6, 8, 0.3, 3.6, 14]] as const)
      palm(pb, V(x, DECK_Y + 0.5, z), h, l, d, sd);
    this.palms = new THREE.Group(); pb.build(this.palms); G.add(this.palms);
    const wakeMat = new THREE.MeshBasicMaterial({ color: "#d8e6f0", transparent: true, opacity: 0.55, depthWrite: false, fog: true });
    this.wake = new THREE.Mesh(new THREE.PlaneGeometry(26, 7).rotateX(-Math.PI / 2), wakeMat);
    this.wake.position.set(-SHIP_L / 2 - 12, 0.05, 0); this.wake.layers.set(NOINK); G.add(this.wake);
    G.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    parent.add(G);
  }
  pose(pos: V3, yaw: number, cover: number, bob: number) {
    this.group.position.set(pos[0], pos[1] + bob, pos[2]); this.group.rotation.set(0, yaw, 0.01 * Math.sin(bob * 9));
    this.leafSpots.forEach((s, i) => {
      const g = smooth((cover - s.k * 0.92) / 0.08), sc = s.s * g;
      this.m4.compose(s.p, this.q, V(sc, sc * 0.85, sc));
      this.leaves.setMatrixAt(i, this.m4);
    });
    this.leaves.instanceMatrix.needsUpdate = true;
    this.leaves.visible = cover > 0.001;
    const pk = smooth((cover - 0.6) / 0.3); this.palms.visible = pk > 0.01; this.palms.scale.set(1, Math.max(0.01, pk), 1);
  }
  setWake(on: number) { this.wake.visible = on > 0.01; (this.wake.material as THREE.MeshBasicMaterial).opacity = 0.55 * on; }
}

// ---------------- islands, palms, rocks ----------------
const sandMat = () => lam("islSand", () => ({ color: "#e3cf9e" }));
const rockMat = () => lam("islRock", () => ({ color: "#8c8578" }));
const frondMat = () => lam("frond", () => ({ color: "#5d8f46", side: THREE.DoubleSide }));
const palm = (b: Batch, at: THREE.Vector3, h: number, lean: number, dir: number, seed: number) => {
  const r = rnd(seed), segs = 6;
  let p = at.clone();
  for (let i = 0; i < segs; i++) {
    const u = (i + 1) / segs, q = V(at.x + Math.cos(dir) * lean * u * u * h, at.y + h * u, at.z + Math.sin(dir) * lean * u * u * h);
    const g = new THREE.CylinderGeometry(0.16 + 0.06 * (1 - u), 0.18 + 0.06 * (1 - u), p.distanceTo(q), 7);
    g.applyMatrix4(new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()), V(1, 1, 1)));
    b.add(g, barkMat()); p = q;
  }
  for (let k = 0; k < 7; k++) { // fronds: long flat leaves drooping from the crown
    const a = (k / 7) * Math.PI * 2 + r(), L = 2.6 + r() * 0.8;
    const g = new THREE.PlaneGeometry(L, 0.7, 6, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + L / 2, w = Math.sin((x / L) * Math.PI) * 0.6; pos.setXYZ(i, x, -0.12 * x * x, pos.getY(i) * w); }
    g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), V(1, 1, 1)));
    b.add(g, frondMat());
  }
};
const lobes = (b: Batch, at: THREE.Vector3, r0: number, seed: number) => {
  const r = rnd(seed);
  for (let k = 0; k < 4; k++) {
    const g = new THREE.SphereGeometry(1, 14, 10), s = r0 * (0.7 + r() * 0.4);
    g.applyMatrix4(new THREE.Matrix4().compose(V(at.x + (r() - 0.5) * r0, at.y + s * 0.6 + r() * r0 * 0.4, at.z + (r() - 0.5) * r0), new THREE.Quaternion(), V(s, s * 0.85, s)));
    b.add(g, leafMat(Math.floor(r() * 5)));
  }
};
const island = (b: Batch, at: V3, R: number, seed: number) => {
  const r = rnd(seed), c = V(...at);
  const sand = new THREE.CylinderGeometry(R, R * 1.25, 1.6, 28); sand.translate(c.x, 0.2, c.z); b.add(sand, sandMat());
  const hill = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  hill.applyMatrix4(M4(V(c.x - R * 0.1, 0.9, c.z - R * 0.15), r() * 3, V(R * 0.8, R * 0.32, R * 0.7))); b.add(hill, leafMat(2));
  for (let k = 0; k < Math.round(R / 3); k++) { const a = r() * Math.PI * 2, d = R * (0.2 + r() * 0.5); lobes(b, V(c.x + Math.cos(a) * d, R * 0.18, c.z + Math.sin(a) * d), 2.2 + r() * 1.6, seed * 31 + k); }
  for (let k = 0; k < Math.round(R / 4); k++) { const a = r() * Math.PI * 2, d = R * (0.65 + r() * 0.25); palm(b, V(c.x + Math.cos(a) * d, 1.0, c.z + Math.sin(a) * d), 6 + r() * 4, 0.25 + r() * 0.2, a, seed * 17 + k); }
  for (let k = 0; k < 4; k++) { const a = r() * Math.PI * 2, d = R * (0.95 + r() * 0.15), g = new THREE.DodecahedronGeometry(1.2 + r() * 1.2, 0); g.translate(c.x + Math.cos(a) * d, 0.3, c.z + Math.sin(a) * d); b.add(g, rockMat()); }
};

// ---------------- harbours ----------------
const harbour = (b: Batch, at: V3, seed: number, warm: boolean) => {
  const c = V(...at), r = rnd(seed);
  const wall = lam("quayWall" + seed, () => ({ map: stoneHD("quayWall" + seed, ["#c9b08a", "#bea580", "#d2ba94", "#b49a75"], "#86704f") }));
  const cob = lam("quayCob", () => ({ map: cobbleHD() }));
  b.add(boxGeo(V(c.x - 80, -2, c.z - 70), V(c.x + 80, QUAY_Y, c.z - 4), 3), wall);
  const top = new THREE.PlaneGeometry(160, 66, 1, 1); top.rotateX(-Math.PI / 2);
  const uv = top.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i) * 16);
  top.translate(c.x, QUAY_Y + 0.01, c.z - 37); b.add(top, cob);
  const dark = lam("bollard", () => ({ color: "#3d414c" }));
  for (let x = -60; x <= 60; x += 12) { const g = new THREE.CylinderGeometry(0.28, 0.34, 0.7, 10); g.translate(c.x + x, QUAY_Y + 0.35, c.z - 5); b.add(g, dark); }
  // warehouses and houses: brand palette walls, blue / orange shutters as accents
  for (let i = 0; i < 9; i++) {
    const st = BRAND_STYLES[(i * 3 + seed) % BRAND_STYLES.length], w = 10 + r() * 6, d = 9 + r() * 4, h = 5 + r() * 5;
    const x = c.x - 64 + i * 16 + r() * 2, z = c.z - 22 - r() * 6 - (i % 2) * 10;
    const wm = lam("hw" + st.wall, () => ({ color: st.wall })), rm = lam("hr" + st.roof, () => ({ color: st.roof })), sm = lam("hs" + st.shutter, () => ({ color: st.shutter }));
    b.add(boxGeo(V(x - w / 2, QUAY_Y, z - d / 2), V(x + w / 2, QUAY_Y + h, z + d / 2)), wm);
    b.add(prism(w + 0.8, d + 0.8, 2.6), rm, M4(V(x, QUAY_Y + h, z)));
    for (let k = 0; k < Math.floor(w / 3); k++) for (let fl = 0; fl < Math.floor(h / 3); fl++) // windows / shutters on the sea face
      b.add(boxGeo(V(x - w / 2 + 1.4 + k * 3, QUAY_Y + 1.6 + fl * 3, z + d / 2), V(x - w / 2 + 2.6 + k * 3, QUAY_Y + 3.0 + fl * 3, z + d / 2 + 0.12)), sm);
  }
  if (warm) { // Geraldton: a wooden jetty and a lighthouse
    const wood = lam("jetty", () => ({ color: "#a07c5c" }));
    b.add(boxGeo(V(c.x + 30, QUAY_Y - 0.3, c.z - 4), V(c.x + 36, QUAY_Y, c.z + 22)), wood);
    for (let z = 0; z <= 20; z += 4) for (const x of [30.4, 35.6]) b.add(boxGeo(V(c.x + x - 0.2, -2, c.z + z - 0.2), V(c.x + x + 0.2, QUAY_Y - 0.3, c.z + z + 0.2)), wood);
    const lh = new THREE.CylinderGeometry(1.6, 2.2, 14, 16); lh.translate(c.x + 60, QUAY_Y + 7, c.z - 14); b.add(lh, lam("lh", () => ({ color: "#f4e9d2" })));
    const lt = new THREE.CylinderGeometry(1.8, 1.8, 1.4, 16); lt.translate(c.x + 60, QUAY_Y + 14.7, c.z - 14); b.add(lt, lam("lhTop", () => ({ color: BRAND_3D.orangeAlb })));
  }
};

// ---------------- planes ----------------
const planeGroup = () => {
  const b = new Batch(), g = new THREE.Group(), m = lam("planeOlive", () => ({ color: "#59604f" })), w = lam("planeRoundel", () => ({ color: "#c94a3a" }));
  const body = new THREE.CylinderGeometry(0.55, 0.3, 8, 10); body.rotateZ(Math.PI / 2); b.add(body, m);
  b.add(boxGeo(V(-0.9, -0.1, -5.5), V(0.9, 0.1, 5.5)), m);
  b.add(boxGeo(V(-3.9, -0.05, -1.8), V(-3.1, 0.05, 1.8)), m);
  b.add(boxGeo(V(-4, 0, -0.06), V(-3.2, 1.3, 0.06)), m);
  for (const z of [-3.8, 3.8]) { const d = new THREE.CylinderGeometry(0.55, 0.55, 0.22, 14); d.translate(0, 0.0, z); b.add(d, w); }
  b.build(g);
  return g;
};

type Mats = Record<string, THREE.Material>;
const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.25 * wTime, 0.12 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c4d6ea", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private moon: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<string, THREE.Texture[]>;
  private ship: Ship;
  private planes: THREE.Group[] = [];
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; base: V3; k: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.1, 1.8), fog: false, depthWrite: false }));
    this.moon.renderOrder = -0.5; this.moon.frustumCulled = false; this.moon.layers.set(NOINK); R.add(this.moon);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = Object.fromEntries((["day", "golden", "night"] as const).map((l) => [l, [0, 1, 2, 3].map((k) => cloudHD(k, ILOOK[l].cloud))]));
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    // ---- static scenery ----
    const b = new Batch();
    harbour(b, JAVA, 1, false);
    harbour(b, GERALDTON, 4, true);
    for (const isl of ISLANDS) island(b, isl.at, isl.r, isl.seed);
    // the Witness' rocks (one per place he watches from)
    for (const [x, z, s] of [[ARCHI[0] - 30.2, ARCHI[2] + 86, 1.8], [ARCHI[0] + 30, ARCHI[2] + 40, 2.2], [ARCHI[0] - 18.2, ARCHI[2] + 86.5, 1.8]] as const) {
      const g = new THREE.DodecahedronGeometry(1, 1); g.applyMatrix4(M4(V(x, 0.0, z), 0.4, V(s, 1.1, s * 0.8))); b.add(g, rockMat());
    }
    b.build(R);
    void M;
    // ---- water ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", WATER_DECL).replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "sea1";
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), waterM);
    sea.receiveShadow = true; R.add(sea);
    // ---- dynamic ----
    this.ship = new Ship(R);
    for (let i = 0; i < 3; i++) { const p = planeGroup(); p.visible = false; this.planes.push(p); R.add(p); }
    const st = smokeTex();
    for (const [x, z] of [[90, -150], [-70, -170], [20, -190]] as const) for (let k = 0; k < 7; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: st, transparent: true, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.layers.set(NOINK);
      this.smoke.push({ m, mat, base: [JAVA[0] + x, 0, JAVA[2] + z], k: k / 7 }); R.add(m);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const o = { az: L.az, el: L.el };
    const az = THREE.MathUtils.degToRad(o.az), el = THREE.MathUtils.degToRad(o.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = ILIGHTS[s.light], K = ILOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 2000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: two-tone uniforms, camera-relative key frozen per shot ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 10, 14, 120);
    this.sun.position.copy(focus).addScaledVector(sunDir, 260); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 560; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, moon / low sun, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.moon.visible = s.light !== "day";
    if (this.moon.visible) {
      const md = s.light === "night" ? V(-0.25, 0.42, -1).normalize().applyAxisAngle(V(0, 1, 0), Math.atan2(-(c.look[0] - c.pos[0]), -(c.look[2] - c.pos[2]))) : sunDir;
      this.moon.position.copy(cam.position).addScaledVector(md, 900);
      this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.2 : 1.7)));
      (this.moon.material as THREE.SpriteMaterial).color.set(s.light === "night" ? "#f4e9d2" : L.sunDisc).multiplyScalar(s.light === "night" ? 1.6 : 4);
    }
    this.clouds.forEach((m, i) => {
      const a = (i / this.clouds.length) * Math.PI * 2 + 0.3, d = 640 + (i % 3) * 60, w = 130 + (i % 4) * 30;
      m.position.set(cam.position.x + Math.cos(a) * d, 110 + (i % 4) * 40, cam.position.z + Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    });
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    // ---- ship, planes, smoke ----
    const sh = shipAt(id, t);
    this.ship.pose(sh.pos, sh.yaw, sh.cover, 0.05 * Math.sin(t * 1.3));
    this.ship.setWake(id === 1 || id === 8 || (id === 10 && t < 51.5) ? 1 : 0);
    const planesOn = id === 4 || id === 7;
    this.planes.forEach((p, i) => {
      p.visible = planesOn;
      if (!planesOn) return;
      const u = (f - s.a) / (s.b - s.a);
      if (id === 4) p.position.set(JAVA[0] - 60 + 130 * u + i * 9, 34 + i * 4, JAVA[2] - 30 - i * 12);
      else p.position.set(ARCHI[0] - 140 + 260 * u + i * 12, 70 + i * 5, ARCHI[2] - 60 - i * 14);
      p.rotation.set(0, 0, -0.04);
    });
    const smokeOn = id === 2;
    for (const sm of this.smoke) {
      sm.m.visible = smokeOn;
      if (!smokeOn) continue;
      const u = (t * 0.08 + sm.k) % 1, sz = 30 + u * 70;
      sm.m.position.set(sm.base[0] - u * 40, 30 + u * 110, sm.base[2]); sm.m.scale.set(sz * 1.5, sz * 1.5, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.8 * (1 - u) ** 1.2;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir }, s.light, sh);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    void fxContact;
    return focus;
  }
}
