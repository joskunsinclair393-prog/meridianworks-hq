"use client";

import { useId } from "react";

// A shaded golf ball with dimples and optional printed text, drawn in SVG.
export default function GolfBall({
  size = 120,
  text,
  ink = "#0a0a0a",
  className = "",
}: {
  size?: number;
  text?: string;
  ink?: string;
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // Dimples on a hex grid. Near the edge they shrink and fade, which reads as a sphere.
  const dimples: { x: number; y: number; r: number; o: number }[] = [];
  for (let row = -6; row <= 6; row++) {
    for (let col = -7; col <= 7; col++) {
      const x = 50 + col * 7.6 + (row % 2 ? 3.8 : 0);
      const y = 50 + row * 6.6;
      const d = Math.hypot(x - 50, y - 50) / 44;
      if (d >= 0.98) continue;
      const k = Math.sqrt(1 - d * d);
      dimples.push({ x, y, r: 2.9 * (0.45 + 0.55 * k), o: 0.1 + 0.16 * k });
    }
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`b${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#ececec" />
          <stop offset="85%" stopColor="#bdbdbd" />
          <stop offset="100%" stopColor="#8a8a8a" />
        </radialGradient>
        <radialGradient id={`s${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`c${id}`}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>
      <ellipse cx="52" cy="95" rx="34" ry="5" fill={`url(#s${id})`} />
      <circle cx="50" cy="50" r="44" fill={`url(#b${id})`} />
      <g clipPath={`url(#c${id})`}>
        {dimples.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#6b6b6b" opacity={d.o} />
        ))}
      </g>
      <ellipse cx="36" cy="30" rx="11" ry="7" fill="#fff" opacity="0.7" transform="rotate(-30 36 30)" />
      {text && (
        <text
          x="50"
          y="55"
          textAnchor="middle"
          fontSize={text.length > 8 ? 9 : 12}
          fontWeight={800}
          letterSpacing="0.5"
          fill={ink}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {text}
        </text>
      )}
    </svg>
  );
}
