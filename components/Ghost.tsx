// Puff, Meridian's ghost mascot. Plain SVG, so it stays sharp from tab icon to hero size.

export type GhostMood = "calm" | "happy" | "thinking" | "surprised" | "wave";

const BODY = "M20 50 A30 30 0 0 1 80 50 V80 q-5 9 -10 0 q-5 -9 -10 0 q-5 9 -10 0 q-5 -9 -10 0 q-5 9 -10 0 q-5 -9 -10 0 Z";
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
}: {
  mood?: GhostMood;
  size?: number;
  float?: boolean;
  glow?: boolean;
  title?: string;
  className?: string;
}) {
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
      <path d={BODY} fill="#fff" />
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
