import PuffSays from "./PuffSays";

const AREAS = [
  {
    title: "Inbox and messages",
    items: [
      "Sorts what needs you from what doesn't",
      "Answers from your hours, prices and stock",
      "Drafts quotes and follows up on leads that went quiet",
    ],
  },
  {
    title: "Customers",
    items: [
      "Books visits and takes orders, day or night",
      "Sends reminders and checks in with customers who haven't been back",
      "Hands you discounts, refunds and complaints",
    ],
  },
  {
    title: "Posting",
    items: [
      "Cuts your clips into short videos",
      "Writes captions in your voice",
      "Schedules posts and waits for your OK",
    ],
  },
];

const FAQ = [
  {
    q: "Will you send things without asking me?",
    a: "You choose. Start with every reply as a draft you approve, then let me send routine ones, like hours, stock and bookings, on my own. Discounts, refunds and complaints always come to you.",
  },
  {
    q: "How do you learn my shop?",
    a: "You give me your hours, prices, menu or services, and a few replies you've written. I answer from that, and I say so when I don't know.",
  },
  {
    q: "What won't you do?",
    a: "I won't give medical, legal or financial advice, and I won't spend your money or make promises you haven't approved.",
  },
  {
    q: "Are you live yet?",
    a: "Not yet. What you see on this page is a scripted demonstration of me. No live AI is running here.",
  },
];

export default function Details() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-10 sm:py-32">
      <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
        What I take off your plate.
      </h2>
      <PuffSays mood="calm" size={64} className="mt-8" bubbleClassName="max-w-md">
        Here&apos;s the full list. You pick which of these I do.
      </PuffSays>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {AREAS.map((a) => (
          <div key={a.title} className="rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold">{a.title}</h3>
            <ul className="mt-4 space-y-3 text-white/80">
              {a.items.map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-sun">✓</span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-24 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-5xl">
        Questions for Puff
      </h2>
      <PuffSays mood="surprised" size={56} className="mt-6" bubbleClassName="max-w-sm">
        Ooh, questions! Tap one and I&apos;ll answer.
      </PuffSays>
      <div className="mt-8 max-w-3xl divide-y divide-white/15 border-y border-white/15">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun">
              {f.q}
              <span className="text-2xl transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-3 max-w-2xl leading-relaxed text-white/75">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
