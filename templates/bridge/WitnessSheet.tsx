// Character sheet for the Witness: 6 poses on one 1080x1920 frame, to validate his look before placing him in 3D.
// Register it in src/Root.tsx as the composition "WitnessSheet" (1 frame is enough).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, WITNESS, type FrontOpts } from "./toon";

const POSES: { label: string; o: FrontOpts }[] = [
  { label: "Neutre + carnet", o: { mode: "stand", expr: "neutral", prop: "notebook" } },
  { label: "Doute", o: { mode: "stand", expr: "doubt", prop: "notebook", headTilt: -4 } },
  { label: "Choc", o: { mode: "stand", expr: "shock", prop: "notebook" } },
  { label: "Regard de cote", o: { mode: "stand", expr: "glance", facing: 1, look: -1, prop: "notebook" } },
  { label: "Soupir", o: { mode: "stand", expr: "sigh", prop: "notebook", headTilt: 5 } },
  { label: "Carnet ouvert", o: { mode: "stand", expr: "smile", prop: "notebookOpen" } },
];

export const WitnessSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("witness sheet"));
  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#F4E9D2";
    g.fillRect(0, 0, 1080, 1920);
    const cols = 2, cw = 540, ch = 600, sc = 0.52;
    POSES.forEach((pose, i) => {
      const cx = (i % cols) * cw, cy = 60 + Math.floor(i / cols) * ch;
      g.setTransform(sc, 0, 0, sc, cx + (cw - 600 * sc) / 2, cy);
      bodyFront(new Pen(g), WITNESS, { seed: 3, ...pose.o });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = "#1B1F2A";
      g.font = "bold 34px sans-serif";
      g.textAlign = "center";
      g.fillText(pose.label, cx + cw / 2, cy + 1000 * sc + 30);
    });
    continueRender(handle);
  }, [handle]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
