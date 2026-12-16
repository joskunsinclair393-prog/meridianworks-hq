import type { ReactNode } from "react";
import PuffSays from "./PuffSays";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      {children}
    </svg>
  );
}

// Ideas on the roadmap. None of these are available today, and the page says so.
const IDEAS: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Answer the phone",
    body: "Pick up when you can't, take a booking or a message, and text you a summary.",
    icon: <Icon><path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5L16 13l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z" /></Icon>,
  },
  {
    title: "Chase unpaid invoices",
    body: "Send friendly reminders on a schedule you set, and tell you who has paid.",
    icon: <Icon><path d="M7 3.5h10v17l-2.5-1.5-2.5 1.5-2.5-1.5L7 20.5z" /><path d="M10 8h4M10 11.5h4M10 15h2.5" /></Icon>,
  },
  {
    title: "Watch your stock",
    body: "Notice when bestsellers run low and draft the reorder for you to approve.",
    icon: <Icon><path d="M4 8l8-4.5L20 8v8l-8 4.5L4 16z" /><path d="M4 8l8 4.5L20 8M12 12.5v8" /></Icon>,
  },
  {
    title: "Speak more languages",
    body: "Reply in the language each customer writes in, still in your voice.",
    icon: <Icon><path d="M4 5.5h9M8.5 4v1.5c0 4-2 7-4.5 8.5M6 9c1 2 3 3.5 5 4.5" /><path d="M12.5 20l3.5-8.5 3.5 8.5M13.7 17.5h4.6" /></Icon>,
  },
  {
    title: "Weekly insights",
    body: "What customers asked about most, what sold, and what you could post next.",
    icon: <Icon><path d="M4 20h16" /><path d="M7 16v-4M12 16V7M17 16v-7" /></Icon>,
  },
  {
    title: "Run slow-day offers",
    body: "Spot a quiet day coming, draft an offer, and send it once you say yes.",
    icon: <Icon><path d="M4 12.5V5h7.5l8.5 8.5-7.5 7.5z" /><circle cx="8.5" cy="9" r="1.3" /></Icon>,
  },
];

export default function Upcoming() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-10 sm:pb-32">
      <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
        What I&apos;m learning next.
      </h2>
      <PuffSays mood="thinking" size={64} className="mt-8" bubbleClassName="max-w-md">
        These aren&apos;t ready yet. They&apos;re ideas for what I could do for your shop later on.
      </PuffSays>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {IDEAS.map((i) => (
          <li key={i.title} className="flex flex-col rounded-2xl bg-white/[0.04] p-6 ring-1 ring-white/10">
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/[0.08] text-white">{i.icon}</span>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white/60 ring-1 ring-white/20">Not yet available</span>
            </div>
            <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold">{i.title}</h3>
            <p className="mt-2 leading-relaxed text-white/70">{i.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
