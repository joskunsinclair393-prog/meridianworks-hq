import type { ReactNode } from "react";

// Line icons on a 24px grid, drawn in the current text color so they flip with the tile.
function Svg({ children, className = "h-6 w-6" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

type Meta = { label: string; sub: string; icon?: ReactNode };

// What the owner sees for each stored answer. The stored values (lib/plan.ts) stay as they are.
export const OPTION_UI: Record<string, Meta> = {
  // Business type
  "Bakery or café": {
    label: "Café & bakery", sub: "Coffee, cakes, fresh bread",
    icon: <Svg><path d="M4.5 9.5h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" /><path d="M16.5 11h1.25a2.25 2.25 0 0 1 0 4.5H16.3" /><path d="M8.5 3.5c-.8.9.8 1.6 0 2.5M12.5 3.5c-.8.9.8 1.6 0 2.5" /></Svg>,
  },
  "Bike or repair shop": {
    label: "Repair shop", sub: "Bikes, phones, gadgets",
    icon: <Svg><path d="M14.5 4.2a4.5 4.5 0 0 0-5.6 5.9L3.8 15.2a1.9 1.9 0 0 0 2.7 2.7l5.1-5.1a4.5 4.5 0 0 0 5.9-5.6l-2.6 2.6-2.4-.5-.5-2.4z" /></Svg>,
  },
  Florist: {
    label: "Florist", sub: "Bouquets, plants, events",
    icon: <Svg><path d="M7 4.5l2.5 2L12 3.5l2.5 3 2.5-2v4a5 5 0 0 1-10 0z" /><path d="M12 13.5v7M12 18c-1.8 0-3.6-.9-4.5-2.7M12 19.5c1.8 0 3.6-.9 4.5-2.7" /></Svg>,
  },
  "Health clinic": {
    label: "Health clinic", sub: "Dental, physio, therapy",
    icon: <Svg><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><path d="M12 8v8M8 12h8" /></Svg>,
  },
  "Salon or spa": {
    label: "Salon & spa", sub: "Hair, nails, beauty",
    icon: <Svg><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /><path d="M8.3 15.7L18 4.5M15.7 15.7L6 4.5" /></Svg>,
  },
  "Retail shop": {
    label: "Retail", sub: "Clothing, gifts, homeware",
    icon: <Svg><path d="M5.5 8.5h13l-.9 11h-11.2z" /><path d="M9 11V7a3 3 0 0 1 6 0v4" /></Svg>,
  },
  "Fitness or studio": {
    label: "Fitness", sub: "Gyms, yoga, classes",
    icon: <Svg><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" /></Svg>,
  },
  "Something else": {
    label: "Something else", sub: "It adapts to any shop",
    icon: <Svg><path d="M11 4l1.6 4.4L17 10l-4.4 1.6L11 16l-1.6-4.4L5 10l4.4-1.6z" /><path d="M17.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></Svg>,
  },

  // Jobs
  "Answer customer messages": {
    label: "Reply to customers", sub: "Email, DMs and website chat",
    icon: <Svg><path d="M4 6.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3 2.5v-2.5a2 2 0 0 1-2-2z" /><path d="M16 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2v2l-2.5-2H12a2 2 0 0 1-2-2v-.5" /></Svg>,
  },
  "Book visits or take orders": {
    label: "Bookings & orders", sub: "Fills your calendar, logs orders",
    icon: <Svg><rect x="4" y="5.5" width="16" height="14" rx="2.5" /><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5M9.5 14.5l1.8 1.8 3.5-3.5" /></Svg>,
  },
  "Send reminders and win back customers": {
    label: "Reminders & follow-ups", sub: "Fewer no-shows, more repeat visits",
    icon: <Svg><path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 1.5H5z" /><path d="M10 20a2 2 0 0 0 4 0" /></Svg>,
  },
  "Post videos and updates on social media": {
    label: "Social media", sub: "Short videos and posts, on schedule",
    icon: <Svg><rect x="6.5" y="3.5" width="11" height="17" rx="2.5" /><path d="M10.5 9.5v5l4-2.5z" /></Svg>,
  },
  "Keep my website up to date": {
    label: "Website updates", sub: "Hours, prices and news kept current",
    icon: <Svg><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.3 2.3 3.4 5.2 3.4 8.5s-1.1 6.2-3.4 8.5c-2.3-2.3-3.4-5.2-3.4-8.5S9.7 5.8 12 3.5z" /></Svg>,
  },
  "Handle forms and paperwork": {
    label: "Admin & paperwork", sub: "Forms, invoices and records",
    icon: <Svg><path d="M7 3.5h7.5l3.5 3.5v13.5H7z" /><path d="M14.5 3.5V7H18M10 12h5M10 15h5M10 18h3" /></Svg>,
  },

  // Voice
  "Friendly and warm": { label: "Warm", sub: "Friendly and personal" },
  "Professional and short": { label: "Polished", sub: "Clear and to the point" },
  "Playful and casual": { label: "Playful", sub: "Light, with a bit of fun" },

  // How much it does alone
  "Show me every reply first": { label: "You approve everything", sub: "Nothing goes out until you say yes." },
  "Send routine replies, ask me about the rest": { label: "You approve the tricky ones", sub: "It answers everyday questions and asks you about the rest." },
  "Handle most things and flag only the unusual": { label: "It runs the day", sub: "It handles most things and flags anything unusual." },
};

export const ui = (o: string): Meta => OPTION_UI[o] ?? { label: o, sub: "" };

// One sample reply per voice, so owners can hear the difference.
export const TONE_SAMPLES: Record<string, string> = {
  "Friendly and warm": "Hi Sam! Yes, we're open 8 to 2 on Sunday. Come say hi!",
  "Professional and short": "Hello Sam. Sunday hours are 8 am to 2 pm.",
  "Playful and casual": "Sunday? We're up and baking 8 till 2. Don't miss the sourdough!",
};

// Level 1 to 3: how much goes out without the owner.
export function AutonomyMeter({ option }: { option: string }) {
  const level = ["Show me every reply first", "Send routine replies, ask me about the rest", "Handle most things and flag only the unusual"].indexOf(option) + 1;
  const share = ["0%", "70%", "94%"][level - 1];
  return (
    <div aria-hidden="true" className="mt-auto pt-5">
      <div className="flex h-2 overflow-hidden rounded-full bg-current/15">
        <span className="h-full rounded-full bg-current" style={{ width: share }} />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-medium opacity-60">
        <span>Sent on its own</span>
        <span>{["None", "Everyday replies", "Almost all"][level - 1]}</span>
      </div>
    </div>
  );
}

// Radio dot for single choice, square box for multi choice.
export function Mark({ on, multi }: { on: boolean; multi?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={
        "grid h-5 w-5 shrink-0 place-items-center ring-1 transition " +
        (multi ? "rounded-md " : "rounded-full ") +
        (on ? "bg-on-ink text-ink ring-on-ink" : "ring-current/30")
      }
    >
      {on && (
        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
      )}
    </span>
  );
}
