"use client";

// Puff, Meridian's ghost mascot. Plain SVG, so it stays sharp from tab icon to hero size.

import { useEffect, useRef } from "react";

export type GhostMood = "calm" | "happy" | "thinking" | "surprised" | "wave";

type Pt = [number, number];

// Puff's outline. The head stays still; the sides and hem bend and flutter as if wind is blowing
// across him. t is time in radians, amp is how hard it flutters, drift is how far the tail trails.
function bodyPath(t: number, amp: number, drift: number): string {
  // How much each height follows the wind: nothing at the head, most at the hem.
  const give = (y: number) => Math.pow(Math.max(0, (y - 50) / 32), 1.6);
  const sway = (y: number, lag: number) => (drift + amp * Math.sin(t - y * 0.085 - lag)) * give(y);

  const pts: Pt[] = [[80, 46]];
  for (let y = 50; y <= 78; y += 4) pts.push([80 + sway(y, 0), y]);
  const n = 24;
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const x = 80 - 60 * u + sway(80, u * 0.9);
    // Three soft scallops that roll along the hem, deeper when the wind is stronger.
    const y = 80 + (4.2 + amp * 0.35) * Math.sin(u * 6 * Math.PI + t * 0.9) * (0.75 + 0.25 * Math.sin(t * 0.7 + u * 3));
    pts.push([x, y]);
  }
  for (let y = 78; y >= 50; y -= 4) pts.push([20 + sway(y, 0.9), y]);
  pts.push([20, 46]);

  // Smooth curve through the points (Catmull-Rom as cubic Béziers).
  const f = (v: number) => Math.round(v * 100) / 100;
  let d = "M20 50 A30 30 0 0 1 80 50";
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + " Z";
}

const STILL = bodyPath(0, 0, 0);

// One animation loop drives every Puff on the page. Scrolling raises the wind, which then eases off.
const bodies = new Map<SVGPathElement, number>();
let frame = 0;
let last = 0;
let phase = 0;
let wind = 0;
let gust = 0;
let lastY = 0;

function onScroll() {
  const y = window.scrollY;
  gust = Math.min(1, gust + Math.abs(y - lastY) / 60);
  lastY = y;
}

function loop(now: number) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now;
  gust *= Math.pow(0.12, dt); // a gust fades over about a second
  wind += (gust - wind) * Math.min(1, dt * 2.5); // and the wind follows it smoothly
  phase += dt * (2.2 + wind * 4.5);
  for (const [el, offset] of bodies) {
    el.setAttribute("d", bodyPath(phase + offset, 1.6 + wind * 3.2, -wind * 6));
  }
  frame = bodies.size ? requestAnimationFrame(loop) : 0;
}

function animate(el: SVGPathElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  bodies.set(el, bodies.size * 1.7);
  if (!frame) {
    last = 0;
    lastY = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    frame = requestAnimationFrame(loop);
  }
  return () => {
    bodies.delete(el);
    if (!bodies.size) {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

const EYE_Y = 50;
const GAP = 10;
const S = 5;
const INK = "#0a0a0a";

function Eyes({ mood }: { mood: GhostMood }) {
  const xs = [50 - GAP, 50 + GAP];
  if (mood === "happy") {
    return (
      <>
        {xs.map((x) => (
          <path key={x} d={`M${x - S} ${EYE_Y + 1.5} Q${x} ${EYE_Y - S * 1.4} ${x + S} ${EYE_Y + 1.5}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        ))}
      </>
    );
  }
  const dx = mood === "thinking" ? 1.6 : 0;
  const dy = mood === "thinking" ? -1.8 : 0;
  const rx = mood === "surprised" ? S * 0.95 : S * 0.75;
  const ry = mood === "surprised" ? S * 0.95 : S;
  return (
    <>
      {xs.map((x) => (
        <g key={x}>
          <ellipse cx={x + dx} cy={EYE_Y + dy} rx={rx} ry={ry} fill={INK} />
          <circle cx={x + dx + rx * 0.35} cy={EYE_Y + dy - ry * 0.4} r={S * 0.28} fill="#fff" />
        </g>
      ))}
    </>
  );
}

function Mouth({ mood }: { mood: GhostMood }) {
  const y = EYE_Y + 11;
  if (mood === "surprised") return <ellipse cx={50} cy={y + 1} rx={2.6} ry={3.2} fill={INK} />;
  if (mood === "thinking") return <path d={`M47 ${y + 1} h6`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />;
  if (mood === "happy") return <path d={`M44 ${y - 2} Q50 ${y + 8} 56 ${y - 2} Z`} fill={INK} />;
  return <path d={`M46.5 ${y} Q50 ${y + 3.5} 53.5 ${y}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" fill="none" />;
}

export default function Ghost({
  mood = "calm",
  size = 96,
  float = true,
  glow = true,
  title,
  className = "",
  wiggle = true,
}: {
  mood?: GhostMood;
  size?: number;
  float?: boolean;
  glow?: boolean;
  title?: string;
  className?: string;
  /** Let the body flutter in the wind. */
  wiggle?: boolean;
}) {
  const body = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (!wiggle || !body.current) return;
    return animate(body.current);
  }, [wiggle]);

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={
        "shrink-0 overflow-visible " +
        (glow ? "ghost-glow " : "") +
        (float ? "motion-safe:animate-[ghost-float_3.2s_ease-in-out_infinite] " : "") +
        className
      }
    >
      {mood === "wave" && (
        <g style={{ transformOrigin: "78px 60px" }} className="motion-safe:animate-[ghost-wave_1s_ease-in-out_infinite]">
          <ellipse cx={83} cy={52} rx={4.5} ry={7.5} fill="#fff" transform="rotate(35 83 52)" />
        </g>
      )}
      <path ref={body} d={STILL} fill="#fff" />
      <circle cx={50 - GAP - 5} cy={EYE_Y + 8} r={3.4} fill={INK} opacity={0.09} />
      <circle cx={50 + GAP + 5} cy={EYE_Y + 8} r={3.4} fill={INK} opacity={0.09} />
      <Eyes mood={mood} />
      <Mouth mood={mood} />
      {mood === "thinking" && (
        <g fill="#fff" opacity={0.75}>
          <circle cx={86} cy={22} r={2} />
          <circle cx={92} cy={13} r={3} />
        </g>
      )}
    </svg>
  );
}
