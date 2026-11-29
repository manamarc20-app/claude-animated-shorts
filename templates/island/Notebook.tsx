// THE NOTEBOOK beat (IDENTITY.md section 3): the one flat 2D moment of every Short. A cream notebook page, plan-blue
// hand-drawn diagram that draws itself on the voice, the Witness in the corner ticking it off at the end.
// Words (s): 37.57 "From the sky, a pilot doesn't see details." 39.84 "He sees shapes and colours."
// 41.93 "A green shape next to other green shapes is just one more island." 45.53 "What gives you away is moving."
// 47.16 "So they only moved in the dark."
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, WITNESS } from "../bridge/toon";
import { FPS } from "./story";

type P = [number, number];
const BLUE = "#2B4C7E", PAPER = "#F4E9D2", INK = "#1B1F2A", ORANGE = "#FF6B1A", GREEN = "#6f9e58", NIGHT = "#1f3563";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const k = (t: number, a: number, d = 0.6) => clamp((t - a) / d); // 0..1 draw-on progress from time a over d seconds
const wob = (x: number, y: number, s: number): P => [x + Math.sin(y * 0.05 + s) * 1.6, y + Math.cos(x * 0.05 + s) * 1.6];

/** stroke a polyline up to progress u (hand-drawn: slight wobble, round caps) */
const draw = (g: CanvasRenderingContext2D, pts: P[], u: number, w = 6, col = BLUE, dash: number[] = []) => {
  if (u <= 0) return;
  const seg: P[] = [];
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let acc = 0; seg.push(pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= u * L) { const r = (u * L - acc) / d; seg.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]); break; }
    acc += d; seg.push(pts[i]);
  }
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.setLineDash(dash);
  g.beginPath(); seg.forEach((p, i) => { const [x, y] = wob(p[0], p[1], i); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.restore();
};
const circle = (cx: number, cy: number, rx: number, ry: number, n = 40): P[] => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * 6.283), cy + ry * Math.sin((i / n) * 6.283)]);
const blobPts = (cx: number, cy: number, r: number, s: number): P[] => Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.283, rr = r * (1 + 0.12 * Math.sin(a * 3 + s) + 0.06 * Math.cos(a * 5 + s)); return [cx + rr * Math.cos(a), cy + rr * 0.62 * Math.sin(a)]; });
const fillBlob = (g: CanvasRenderingContext2D, pts: P[], col: string, a: number) => {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill(); g.restore();
};

export const Notebook: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // desk + page (slight push-in over the beat)
    g.fillStyle = "#3a2a22"; g.fillRect(0, 0, 1080, 1920);
    const zoom = 1 + 0.04 * clamp((t - 37.33) / 11.6);
    g.translate(540, 900); g.scale(zoom, zoom); g.rotate(-0.015); g.translate(-540, -900);
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(96, 196, 900, 1420);
    g.fillStyle = PAPER; g.fillRect(80, 180, 900, 1420);
    g.strokeStyle = "rgba(43,76,126,0.12)"; g.lineWidth = 2;
    for (let y = 260; y < 1580; y += 48) { g.beginPath(); g.moveTo(80, y); g.lineTo(980, y); g.stroke(); }
    g.strokeStyle = "rgba(201,74,58,0.35)"; g.beginPath(); g.moveTo(170, 180); g.lineTo(170, 1600); g.stroke();
    for (let y = 230; y < 1580; y += 80) { g.fillStyle = "#3a2a22"; g.beginPath(); g.arc(112, y, 12, 0, 6.283); g.fill(); }
    // 1. the pilot's eye: a plane at the top, dashed sight lines fanning down (37.57)
    const pl = k(t, 37.6, 0.8);
    draw(g, [[470, 330], [640, 330]], pl, 8);
    draw(g, [[540, 290], [560, 330], [540, 370]], k(t, 38.0, 0.4), 8);
    draw(g, [[470, 315], [470, 345]], k(t, 38.2, 0.3), 8);
    for (const [x, d] of [[300, 0], [560, 0.15], [820, 0.3]] as const) draw(g, [[555, 360], [x, 860]], k(t, 38.6 + d, 0.6), 4, BLUE, [14, 14]);
    // "doesn't see details": a tiny detailed ship crossed out (38.9)
    draw(g, [[700, 470], [800, 470], [780, 500], [715, 500], [700, 470]], k(t, 38.9, 0.4), 4);
    draw(g, [[740, 470], [740, 450], [760, 450], [760, 470]], k(t, 39.1, 0.3), 4);
    draw(g, [[690, 440], [815, 515]], k(t, 39.3, 0.25), 6, ORANGE);
    // 2. shapes and colours: four blobs on the sea line (39.84 / 41.93)
    draw(g, [[200, 900], [880, 900]], k(t, 39.9, 0.6), 4, BLUE, [2, 16]);
    const isl: [number, number, number][] = [[290, 880, 70], [480, 860, 95], [690, 885, 65]];
    isl.forEach(([x, y, r], i) => {
      const u = k(t, 40.2 + i * 0.35, 0.5);
      fillBlob(g, blobPts(x, y, r, i), GREEN, 0.85 * u);
      draw(g, blobPts(x, y, r, i), u, 6);
    });
    // the ship-island: same green shape (41.93 "one more island")
    const shipX = 860 - 70 * k(t, 45.6, 1.4); // it slides: that is what a pilot notices
    const su = k(t, 42.4, 0.6);
    fillBlob(g, blobPts(shipX, 890, 60, 7), GREEN, 0.85 * su);
    draw(g, blobPts(shipX, 890, 60, 7), su, 6);
    // brackets "= the same" between the ship-island and its neighbours (43.6)
    draw(g, [[740, 960], [740, 990], [920, 990], [920, 960]], k(t, 43.6, 0.5), 4);
    draw(g, [[600, 960], [600, 990], [760, 990]], k(t, 43.9, 0.4), 4);
    // 3. moving gives you away (45.53): motion lines + orange exclamation over the moving blob
    if (t >= 45.5 && t < 47.1) {
      for (let i = 0; i < 3; i++) draw(g, [[shipX + 70 + i * 6, 860 + i * 25], [shipX + 150 + i * 6, 860 + i * 25]], k(t, 45.7 + i * 0.1, 0.3), 5, ORANGE);
      draw(g, [[shipX, 760], [shipX, 800]], k(t, 46.1, 0.2), 10, ORANGE); draw(g, [[shipX, 822], [shipX, 824]], k(t, 46.3, 0.1), 12, ORANGE);
    }
    // 4. only in the dark (47.16): lower half of the page goes night blue, moon, dotted route south, tick
    const nk = k(t, 47.2, 0.5);
    if (nk > 0) {
      g.save(); g.globalAlpha = 0.9 * nk; g.fillStyle = NIGHT; g.fillRect(180, 1060, 760, 460); g.restore();
      draw(g, circle(830, 1150, 40, 40), nk, 6, PAPER);
      draw(g, [[300, 1260], [450, 1300], [600, 1350], [760, 1440]], k(t, 47.6, 0.8), 6, PAPER, [16, 16]);
      fillBlob(g, blobPts(760, 1440, 45, 7), GREEN, 0.9 * k(t, 48.2, 0.3));
    }
    // tick in the margin (48.4)
    draw(g, [[205, 1490], [235, 1530], [300, 1440]], k(t, 48.4, 0.35), 12, ORANGE);
    // the Witness in the corner, pencil in hand (reaction changes on the words)
    g.setTransform(0.36, 0, 0, 0.36, 760, 1530);
    const expr = t > 48.3 ? "smile" : t > 45.5 ? "shock" : t > 41.9 ? "doubt" : "neutral";
    bodyFront(new Pen(g), WITNESS, { mode: "stand", expr, prop: "notebookOpen", seed: 3, facing: -1, look: t > 48.3 ? 0 : -1 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    void INK;
  }, [t]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
