"use client";

import { useId } from "react";

// Over-ear headphones drawn in SVG, with an optional engraving on the right ear cup.
export default function Headphones({
  size = 140,
  engraving,
  finish = "black",
  className = "",
}: {
  size?: number;
  engraving?: string;
  finish?: "black" | "silver" | "white";
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tone = {
    black: ["#3a3a3a", "#0d0d0d", "#9a9a9a"],
    silver: ["#e6e6e6", "#8c8c8c", "#2a2a2a"],
    white: ["#ffffff", "#cfcfcf", "#3a3a3a"],
  }[finish];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tone[0]} />
          <stop offset="100%" stopColor={tone[1]} />
        </linearGradient>
        <radialGradient id={`s${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="112" rx="44" ry="5" fill={`url(#s${id})`} />
      {/* headband */}
      <path d="M22 66 C22 28 40 12 60 12 C80 12 98 28 98 66" fill="none" stroke={tone[1]} strokeWidth="7" strokeLinecap="round" />
      <path d="M26 62 C27 32 42 18 60 18 C78 18 93 32 94 62" fill="none" stroke={tone[0]} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      {/* sliders */}
      <rect x="17" y="58" width="9" height="16" rx="3" fill={tone[1]} />
      <rect x="94" y="58" width="9" height="16" rx="3" fill={tone[1]} />
      {/* ear cups */}
      <rect x="8" y="68" width="30" height="40" rx="13" fill={`url(#c${id})`} />
      <rect x="82" y="68" width="30" height="40" rx="13" fill={`url(#c${id})`} />
      <rect x="34" y="72" width="7" height="32" rx="3.5" fill="#1f1f1f" />
      <rect x="79" y="72" width="7" height="32" rx="3.5" fill="#1f1f1f" />
      <ellipse cx="17" cy="78" rx="5" ry="3" fill="#fff" opacity="0.18" />
      <ellipse cx="91" cy="78" rx="5" ry="3" fill="#fff" opacity="0.18" />
      {engraving && (
        <text
          x="97"
          y="91"
          textAnchor="middle"
          fontSize={engraving.length > 5 ? 5 : 6.5}
          fontWeight={700}
          letterSpacing="0.4"
          fill={tone[2]}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {engraving}
        </text>
      )}
    </svg>
  );
}
