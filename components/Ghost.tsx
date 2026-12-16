"use client";

// Puff, Meridian's ghost mascot. Plain SVG, so it stays sharp from tab icon to hero size.

import { useEffect, useId, useRef } from "react";

export type GhostMood = "calm" | "happy" | "thinking" | "surprised" | "wave";

// Head and body down to just above the hem.
const BODY = "M20 50 A30 30 0 0 1 80 50 V77 H20 Z";
// The hem: a strip of waves twice as wide as Puff. It slides sideways and is clipped to the body,
// so the bottom looks like it ripples.
const HEM = "M0 76 H120 V80" + " q-5 9 -10 0 q-5 -9 -10 0".repeat(6) + " Z";

// One shared scroll listener tilts every Puff that asks for it, then lets them settle back.
const leaning = new Set<SVGGElement>();
let lastY = 0;
let target = 0;
let current = 0;
let frame = 0;
let listening = false;

function tick() {
  frame = 0;
  target *= 0.86;
  current += (target - current) * 0.18;
  const a = Math.abs(current);
  for (const el of leaning) {
    el.style.transform = `translateY(${-a * 0.6}px) rotate(${current}deg) scale(${1 - a * 0.004}, ${1 + a * 0.006})`;
  }
  if (Math.abs(current) > 0.02 || Math.abs(target) > 0.02) frame = requestAnimationFrame(tick);
}

function onScroll() {
  const y = window.scrollY;
  const dy = y - lastY;
  lastY = y;
  target = Math.max(-14, Math.min(14, target + dy * 0.12));
  if (!frame) frame = requestAnimationFrame(tick);
}

function addLean(el: SVGGElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  leaning.add(el);
  if (!listening) {
    lastY = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    listening = true;
  }
  return () => {
    leaning.delete(el);
    if (!leaning.size && listening) {
      window.removeEventListener("scroll", onScroll);
      listening = false;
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
  lean = false,
  wiggle = true,
}: {
  mood?: GhostMood;
  size?: number;
  float?: boolean;
  glow?: boolean;
  title?: string;
  className?: string;
  /** Tilt with the page's scroll speed. */
  lean?: boolean;
  /** Ripple the hem. */
  wiggle?: boolean;
}) {
  const clip = "ghost-clip-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const body = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!lean || !body.current) return;
    return addLean(body.current);
  }, [lean]);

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
      <defs>
        <clipPath id={clip}>
          <rect x="20" y="60" width="60" height="40" />
        </clipPath>
      </defs>
      <g ref={body} style={{ transformOrigin: "50px 82px", transition: "transform 60ms linear" }}>
      {mood === "wave" && (
        <g style={{ transformOrigin: "78px 60px" }} className="motion-safe:animate-[ghost-wave_1s_ease-in-out_infinite]">
          <ellipse cx={83} cy={52} rx={4.5} ry={7.5} fill="#fff" transform="rotate(35 83 52)" />
        </g>
      )}
      <path d={BODY} fill="#fff" />
      <g clipPath={`url(#${clip})`}>
        <path d={HEM} fill="#fff" className={wiggle ? "motion-safe:animate-[ghost-hem_1.1s_linear_infinite]" : ""} />
      </g>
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
      </g>
    </svg>
  );
}
