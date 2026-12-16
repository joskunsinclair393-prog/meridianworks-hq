import type { ReactNode } from "react";

// Simple line icons drawn with the current text color, so they flip with the tile.
function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
      {children}
    </svg>
  );
}

export const ICONS: Record<string, ReactNode> = {
  // Kinds of business
  "Bakery or café": <Svg><path d="M5 10h12v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" /><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M9 3c-1 1.2 1 2.3 0 3.5M13 3c-1 1.2 1 2.3 0 3.5" /></Svg>,
  "Bike or repair shop": <Svg><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M14 6h2" /></Svg>,
  Florist: <Svg><circle cx="12" cy="8" r="2" /><path d="M12 4a2.5 2.5 0 0 1 3.5 3 2.5 2.5 0 0 1-1 4 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-1-4A2.5 2.5 0 0 1 12 4z" /><path d="M12 12.5V21M12 17c-2.5 0-4-1.5-4.5-3.5 2.5 0 4 1.5 4.5 3.5zM12 18c2.5 0 4-1.5 4.5-3.5-2.5 0-4 1.5-4.5 3.5z" /></Svg>,
  "Dental clinic": <Svg><path d="M8 3.5c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7 .5 2.5 1 5.5 2.5 5.5S10 17 12 17s2 3.5 3.5 3.5S17.5 17.5 18 15c.5-2.5 2-4 2-7 0-2.5-1.5-4.5-4-4.5-1.8 0-2.5 1-4 1s-2.2-1-4-1z" /></Svg>,
  "Salon or spa": <Svg><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M7.8 16.3L18 4M16.2 16.3L6 4" /></Svg>,
  "Retail shop": <Svg><path d="M5 8h14l-1 12H6z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></Svg>,
  "Fitness or studio": <Svg><path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10" /></Svg>,
  "Something else": <Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" /></Svg>,
  // Jobs
  "Answer customer messages": <Svg><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></Svg>,
  "Book visits or take orders": <Svg><rect x="4" y="5.5" width="16" height="14" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4" /></Svg>,
  "Send reminders and win back customers": <Svg><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></Svg>,
  "Post videos and updates on social media": <Svg><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><path d="M10 9.5v5l4.5-2.5z" /></Svg>,
  "Keep my website up to date": <Svg><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 8.5h17M6.5 6.5h.01M9 6.5h.01M7 12h6M7 15h10" /></Svg>,
  "Handle forms and paperwork": <Svg><path d="M7 3.5h7l4 4v13H7z" /><path d="M14 3.5v4h4M10 12h5M10 15h5M10 18h3" /></Svg>,
};

// One sample reply per tone, so owners can hear the difference.
export const TONE_SAMPLES: Record<string, string> = {
  "Friendly and warm": "Hi Sam! We're open Sunday from 8 to 2. Come say hi!",
  "Professional and short": "Hello Sam, we are open Sunday from 8 am to 2 pm.",
  "Playful and casual": "Sunday? We're up and baking from 8 till 2. Don't miss the sourdough!",
};

function Node({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return (
    <span className={"rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-current " + (strong ? "" : "opacity-60")}>
      {children}
    </span>
  );
}
const Arrow = () => <span aria-hidden="true" className="text-xs opacity-60">→</span>;

// A small diagram of who each message passes through, for each approval level.
export function ApprovalDiagram({ option }: { option: string }) {
  const i = ["Show me every reply first", "Send routine replies, ask me about the rest", "Handle most things and flag only the unusual"].indexOf(option);
  return (
    <div aria-hidden="true" className="mt-3 space-y-1.5">
      {i === 0 && (
        <div className="flex flex-wrap items-center gap-1">
          <Node>Customer</Node><Arrow /><Node>Meridian</Node><Arrow /><Node strong>You</Node><Arrow /><Node>Customer</Node>
        </div>
      )}
      {i === 1 && (
        <>
          <div className="flex flex-wrap items-center gap-1">
            <Node>Customer</Node><Arrow /><Node>Meridian</Node><Arrow /><Node>Customer</Node>
            <span className="ml-1 text-[11px] opacity-60">routine</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <Node>Customer</Node><Arrow /><Node>Meridian</Node><Arrow /><Node strong>You</Node>
            <span className="ml-1 text-[11px] opacity-60">everything else</span>
          </div>
        </>
      )}
      {i === 2 && (
        <>
          <div className="flex flex-wrap items-center gap-1">
            <Node>Customer</Node><Arrow /><Node>Meridian</Node><Arrow /><Node>Customer</Node>
            <span className="ml-1 text-[11px] opacity-60">most messages</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <Node>Meridian</Node><Arrow /><Node strong>You</Node>
            <span className="ml-1 text-[11px] opacity-60">only the unusual</span>
          </div>
        </>
      )}
    </div>
  );
}

export function Check() {
  return (
    <span aria-hidden="true" className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-on-ink text-ink">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
    </span>
  );
}
