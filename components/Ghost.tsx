// Meridian's ghost mascot, drawn as plain SVG so it stays sharp from favicon size to hero size.

export type GhostVariant = "puff" | "mochi" | "wisp";
export type GhostMood = "calm" | "happy" | "thinking" | "surprised" | "wave";

const BODY: Record<GhostVariant, string> = {
  // Classic dome with a scalloped hem
  puff: "M20 50 A30 30 0 0 1 80 50 V80 q-5 9 -10 0 q-5 -9 -10 0 q-5 9 -10 0 q-5 -9 -10 0 q-5 9 -10 0 q-5 -9 -10 0 Z",
  // Short and round, with three soft feet
  mochi: "M16 58 C16 32 32 20 50 20 C68 20 84 32 84 58 V76 c-2 11 -20.7 11 -22.7 0 c-2 11 -20.6 11 -22.6 0 c-2 11 -20.7 11 -22.7 0 Z",
  // A floating sheet with an uneven hem
  wisp: "M50 14 C70 14 80 30 80 48 V70 C80 80 74 86 66 84 C60 82 58 89 52 90 C46 91 41 86 35 88 C27 90 20 82 20 70 V48 C20 30 30 14 50 14 Z",
};

const FACE: Record<GhostVariant, { y: number; gap: number; s: number }> = {
  puff: { y: 50, gap: 10, s: 5 },
  mochi: { y: 52, gap: 12, s: 5.5 },
  wisp: { y: 46, gap: 9, s: 5 },
};

const ARM: Record<GhostVariant, { x: number; y: number }> = {
  puff: { x: 81, y: 56 },
  mochi: { x: 85, y: 58 },
  wisp: { x: 81, y: 54 },
};

function Eyes({ mood, y, gap, s }: { mood: GhostMood; y: number; gap: number; s: number }) {
  const xs = [50 - gap, 50 + gap];
  if (mood === "happy") {
    return (
      <>
        {xs.map((x) => (
          <path key={x} d={`M${x - s} ${y + 1.5} Q${x} ${y - s * 1.4} ${x + s} ${y + 1.5}`} stroke="#0a0a0a" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        ))}
      </>
    );
  }
  const dx = mood === "thinking" ? 1.6 : 0;
  const dy = mood === "thinking" ? -1.8 : 0;
  const rx = mood === "surprised" ? s * 0.95 : s * 0.75;
  const ry = mood === "surprised" ? s * 0.95 : s;
  return (
    <>
      {xs.map((x) => (
        <g key={x}>
          <ellipse cx={x + dx} cy={y + dy} rx={rx} ry={ry} fill="#0a0a0a" />
          <circle cx={x + dx + rx * 0.35} cy={y + dy - ry * 0.4} r={s * 0.28} fill="#fff" />
        </g>
      ))}
    </>
  );
}

function Mouth({ mood, y }: { mood: GhostMood; y: number }) {
  const my = y + 11;
  if (mood === "surprised") return <ellipse cx={50} cy={my + 1} rx={2.6} ry={3.2} fill="#0a0a0a" />;
  if (mood === "thinking") return <path d={`M47 ${my + 1} h6`} stroke="#0a0a0a" strokeWidth={2.2} strokeLinecap="round" />;
  if (mood === "happy") return <path d={`M44 ${my - 2} Q50 ${my + 8} 56 ${my - 2} Z`} fill="#0a0a0a" />;
  return <path d={`M46.5 ${my} Q50 ${my + 3.5} 53.5 ${my}`} stroke="#0a0a0a" strokeWidth={2.2} strokeLinecap="round" fill="none" />;
}

export default function Ghost({
  variant = "puff",
  mood = "calm",
  size = 96,
  float = true,
  title,
}: {
  variant?: GhostVariant;
  mood?: GhostMood;
  size?: number;
  float?: boolean;
  title?: string;
}) {
  const f = FACE[variant];
  const arm = ARM[variant];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={"ghost-glow overflow-visible " + (float ? "motion-safe:animate-[ghost-float_3.2s_ease-in-out_infinite]" : "")}
    >
      {mood === "wave" && (
        <g style={{ transformOrigin: `${arm.x - 3}px ${arm.y + 4}px` }} className="motion-safe:animate-[ghost-wave_1s_ease-in-out_infinite]">
          <ellipse cx={arm.x + 2} cy={arm.y - 4} rx={4.5} ry={7.5} fill="#fff" transform={`rotate(35 ${arm.x + 2} ${arm.y - 4})`} />
        </g>
      )}
      <path d={BODY[variant]} fill="#fff" />
      {/* soft cheeks */}
      <circle cx={50 - f.gap - 5} cy={f.y + 8} r={3.4} fill="#0a0a0a" opacity={0.09} />
      <circle cx={50 + f.gap + 5} cy={f.y + 8} r={3.4} fill="#0a0a0a" opacity={0.09} />
      <Eyes mood={mood} {...f} />
      <Mouth mood={mood} y={f.y} />
      {mood === "thinking" && (
        <g fill="#fff" opacity={0.75}>
          <circle cx={86} cy={22} r={2} />
          <circle cx={92} cy={13} r={3} />
        </g>
      )}
    </svg>
  );
}
