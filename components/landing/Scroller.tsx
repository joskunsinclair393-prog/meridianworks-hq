"use client";

import { useEffect, useRef, useState } from "react";
import Ghost, { type GhostMood } from "@/components/Ghost";
import { SHOPS } from "./data";
import { EXTRAS } from "./extras";
import { MORE } from "./more";

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const typed = (s: string, f: number) => s.slice(0, Math.round(s.length * f));

const SCENES = [
  {
    title: "First, I work your inbox.",
    say: "I read every email and message, sort them, and answer in your voice. If I'm not sure, I wait for you.",
  },
  {
    title: "I keep your website current.",
    say: "You text me a change, and I put it on your website and your Google listing.",
  },
  {
    title: "I talk to your customers.",
    say: "Questions, bookings and orders get answered at 2 am the same as at noon.",
  },
  {
    title: "I answer your reviews.",
    say: "Happy reviews get a thank-you right away. Unhappy ones wait for you.",
  },
  {
    title: "I post for you.",
    say: "I cut a short video from your clips, write the caption, and post it when you say so.",
  },
  {
    title: "Then I tell you how it went.",
    say: "One short message at the end of the day: what I did, and what needs you.",
  },
];
const N = SCENES.length;

// What Puff says and how it looks, given the scene and how far into it the visitor has scrolled.
function guide(scene: number, f: number): { say: string; mood: GhostMood } {
  const base = SCENES[scene].say;
  switch (scene) {
    case 0:
      return { say: base, mood: "thinking" };
    case 1:
      return f > 0.8 ? { say: "Done. Customers see the new hours everywhere.", mood: "happy" } : { say: base, mood: "calm" };
    case 2:
      return f > 0.82
        ? { say: "That one's unusual, so I passed it to you. You decide.", mood: "wave" }
        : { say: base, mood: "happy" };
    case 3:
      return f > 0.8 ? { say: "Reply posted. Nice review!", mood: "happy" } : { say: base, mood: "calm" };
    case 4:
      return f > 0.88 ? { say: "Posted, right on schedule.", mood: "happy" } : { say: base, mood: "calm" };
    default:
      return f > 0.8 ? { say: "That's my day. Goodnight, see you at 6 am!", mood: "wave" } : { say: base, mood: "happy" };
  }
}

export default function Scroller() {
  const wrap = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [shopIdx, setShopIdx] = useState(0);
  const shop = SHOPS[shopIdx];

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(clamp(-r.top / total));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const mins = Math.round(360 + p * (1439 - 360));
  const h24 = Math.floor(mins / 60);
  const clock = `${h24 % 12 || 12}:${String(mins % 60).padStart(2, "0")} ${h24 >= 12 ? "pm" : "am"}`;
  const scene = Math.min(N - 1, Math.floor(p * N));
  const f = seg(p, scene / N + 0.01, (scene + 1) / N - 0.02);
  const g = guide(scene, f);

  return (
    <div ref={wrap} className="relative h-[800vh] bg-night text-white">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-5 pb-6 pt-24 sm:px-10 sm:pt-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_72%_50%,rgba(255,255,255,0.07),transparent_70%)]" />
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 md:grid-cols-[1fr_1.25fr] md:gap-12">
          {/* copy */}
          <div>
            <div className="mb-3 flex flex-wrap gap-1.5 sm:mb-4 sm:gap-2" role="group" aria-label="Choose a shop">
              {SHOPS.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setShopIdx(i)}
                  aria-pressed={i === shopIdx}
                  className={
                    "rounded-full px-3 py-1 text-xs font-medium sm:px-3.5 sm:py-1.5 sm:text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint " +
                    (i === shopIdx ? "bg-sun text-night" : "bg-white/10 text-white ring-1 ring-white/20 hover:ring-white/50")
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>
            <p
              className="font-[family-name:var(--font-display)] text-4xl font-bold tabular-nums text-sun sm:text-7xl"
              aria-label={`Time of day in the demo: ${clock}`}
            >
              {clock}
            </p>
            <div className="mt-1 grid sm:mt-2">
              {SCENES.map((sc, i) => (
                <h2
                  key={sc.title}
                  aria-hidden={scene !== i}
                  className={
                    "[grid-area:1/1] font-[family-name:var(--font-display)] text-2xl font-bold leading-[1.02] tracking-tight text-white transition-opacity duration-300 sm:text-5xl md:min-h-[2.04em] " +
                    (scene === i ? "opacity-100" : "pointer-events-none opacity-0")
                  }
                >
                  {sc.title}
                </h2>
              ))}
            </div>
            <div className="mt-1 flex items-end gap-2 sm:hidden" aria-hidden="true">
              <span>
                <Ghost mood={g.mood} size={36} float={false} />
              </span>
              <p key={g.say} className="line-clamp-3 rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[13px] font-medium leading-snug text-night">
                {g.say}
              </p>
            </div>
            <div className="mt-4 hidden items-end gap-3 sm:flex" aria-live="polite">
              <span>
                <Ghost mood={g.mood} size={72} />
              </span>
              <p key={g.say} className="max-w-sm rounded-2xl rounded-bl-md bg-white px-4 py-3 font-medium leading-snug text-night shadow-[0_0_32px_rgba(255,255,255,0.18)] motion-safe:animate-[rise_0.25s_ease-out]">
                {g.say}
              </p>
            </div>
          </div>

          {/* screen */}
          <div className="relative h-[min(38vh,460px)] overflow-hidden ui-dark rounded-2xl bg-panel text-ink shadow-2xl shadow-black/60 ring-1 ring-white/10 md:h-[min(62vh,520px)]">
            <div className="flex items-center gap-2 border-b border-ink/10 bg-chalk px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="ml-3 truncate text-sm text-ink/60">{shop.name}</span>
              <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-mint">
                <Ghost size={18} glow={false} />
                Puff is working
              </span>
            </div>

            <Pane show={scene === 0}>
              <Inbox shop={shop} t={(scene === 0 ? f : scene > 0 ? 1 : 0) * shop.inbox.length} />
            </Pane>
            <Pane show={scene === 1}>
              <Website shop={shop} f={scene === 1 ? f : 0} />
            </Pane>
            <Pane show={scene === 2}>
              <Chat shop={shop} f={scene === 2 ? f : 0} />
            </Pane>
            <Pane show={scene === 3}>
              <Review shop={shop} f={scene === 3 ? f : 0} />
            </Pane>
            <Pane show={scene === 4}>
              <Video shop={shop} f={scene === 4 ? f : 0} />
            </Pane>
            <Pane show={scene === 5}>
              <Recap shop={shop} f={scene === 5 ? f : 0} />
            </Pane>
          </div>
        </div>
        <div className="relative mx-auto mt-10 w-full max-w-6xl" aria-hidden>
          <div className="relative h-px bg-white/25">
            <span className="absolute bottom-0 -translate-x-1/2" style={{ left: `${p * 100}%` }}>
              <span className="block">
                <Ghost mood={g.mood} size={34} />
              </span>
            </span>
          </div>
          <div className="mt-2 flex justify-between text-xs text-white/50">
            {["6 am", "9 am", "12 pm", "3 pm", "6 pm", "9 pm", "12 am"].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <p className="relative mx-auto mt-3 w-full max-w-6xl text-xs text-white/50">
          Scripted demonstration of Meridian. No live AI is running on this page, and the shops and messages are made up.
        </p>
      </div>
    </div>
  );
}

function Pane({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div
      className={
        "absolute inset-x-0 bottom-0 top-[45px] transition-opacity duration-300 " +
        (show ? "opacity-100" : "pointer-events-none opacity-0")
      }
    >
      {children}
    </div>
  );
}

function Inbox({ shop, t }: { shop: (typeof SHOPS)[number]; t: number }) {
  const n = shop.inbox.length;
  const a = Math.min(n - 1, Math.floor(t));
  const frac = clamp(t - a);
  const row = shop.inbox[a];
  const allDone = t >= n;
  return (
    <div className="grid h-full grid-rows-[auto_1fr] sm:grid-cols-[0.9fr_1.1fr] sm:grid-rows-1">
      <ul className="relative border-b border-ink/10 sm:border-b-0 sm:border-r">
        {shop.inbox.map((m, i) => {
          const done = t >= i + 1;
          const active = i === a && !allDone;
          return (
            <li
              key={m.subject}
              className={
                "flex items-center gap-3 border-b border-ink/5 px-4 py-2.5 transition-colors sm:py-3.5 " +
                (active ? "bg-amber/15" : "")
              }
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{m.from}</p>
                <p className="truncate text-sm text-ink/60">{m.subject}</p>
              </div>
              <span
                className={
                  "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium transition " +
                  (done
                    ? i === n - 1
                      ? "bg-ink text-on-ink"
                      : "bg-mint/15 text-mint"
                    : active
                      ? "bg-amber text-night"
                      : "bg-chalk text-ink/40")
                }
              >
                {done ? (i === n - 1 ? "For you" : "Replied") : active ? "Writing" : "New"}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="hidden flex-col p-5 sm:flex">
        <p className="text-sm text-ink/50">Reply to {row.from}</p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-ink">{row.subject}</p>
        <p className="mt-4 rounded-xl bg-chalk p-4 leading-relaxed text-ink">
          {typed(row.reply, allDone ? 1 : clamp(frac * 1.6))}
          {!allDone && frac < 0.62 && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-ink motion-safe:animate-pulse" />}
        </p>
        {!allDone && (
          <div className="mt-4">
            <p className="text-sm text-ink/50">What it checked</p>
            <ul className="mt-1.5 space-y-1">
              {EXTRAS[shop.id].checks[a].map((c, ci) => (
                <li
                  key={c}
                  className={"flex gap-2 text-sm text-ink/80 transition-opacity " + (frac > 0.15 + ci * 0.2 ? "opacity-100" : "opacity-0")}
                >
                  <span className="text-mint">✓</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-auto text-sm text-ink/50">
          {allDone ? "Inbox clear. One message is waiting for you." : `${Math.min(n, Math.floor(t))} of ${n} done`}
        </p>
      </div>
    </div>
  );
}

function Chat({ shop, f }: { shop: (typeof SHOPS)[number]; f: number }) {
  const msgs = shop.chat;
  const visible = Math.min(msgs.length, Math.floor(f * (msgs.length + 0.6)) + 1);
  return (
    <div className="flex h-full flex-col justify-end gap-2.5 overflow-hidden bg-panel p-4 sm:p-5">
      {msgs.slice(0, visible).flatMap((m, i) => {
        const node = (() => {
        if (m.from === "flag") {
          return (
            <div key={i} className="rounded-xl border-l-4 border-ink bg-chalk px-4 py-3 text-sm text-ink">
              <p className="font-[family-name:var(--font-display)] font-semibold">Passed to you</p>
              <p className="mt-0.5 text-ink/70">{m.text}</p>
            </div>
          );
        }
        const mine = m.from === "customer";
        return (
          <div key={i} className={mine ? "flex justify-start" : "flex justify-end"}>
            <p
              className={
                "max-w-[82%] rounded-2xl px-4 py-2 text-sm leading-relaxed sm:text-base " +
                (mine ? "rounded-bl-sm bg-chalk text-ink" : "rounded-br-sm bg-mint text-on-mint")
              }
            >
              {m.text}
            </p>
          </div>
        );
        })();
        if (i !== 3) return [node];
        const o = EXTRAS[shop.id].order;
        return [
          node,
          <div key="order" className="flex justify-end">
            <div className="max-w-[82%] rounded-xl border-2 border-mint/40 bg-panel px-4 py-2.5 text-sm text-ink">
              <p className="font-[family-name:var(--font-display)] font-semibold text-mint">{o.title}</p>
              {o.lines.map((l) => (
                <p key={l} className="text-ink/80">{l}</p>
              ))}
            </div>
          </div>,
        ];
      })}
    </div>
  );
}

function Video({ shop, f }: { shop: (typeof SHOPS)[number]; f: number }) {
  const bar = seg(f, 0, 0.25);
  const cap = seg(f, 0.25, 0.55);
  const platforms = ["Instagram", "TikTok", "Facebook"];
  return (
    <div className="grid h-full gap-4 p-4 sm:grid-cols-[auto_1fr] sm:p-5">
      <div className="relative mx-auto flex aspect-[9/16] h-full max-h-[300px] flex-col justify-end overflow-hidden rounded-xl bg-night p-3 ring-1 ring-white/10 sm:max-h-none">
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-night to-night" />
        <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="#0f2419"><path d="M5 3l10 6-10 6z" /></svg>
        </div>
        <p className="relative font-[family-name:var(--font-display)] text-sm font-semibold leading-tight text-white">
          {shop.video.title}
        </p>
        <div className="relative mt-2 h-1 rounded-full bg-white/25">
          <div className="h-full rounded-full bg-amber" style={{ width: `${bar * 100}%` }} />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <p className="text-sm text-ink/50">{bar < 1 ? "Editing your clips" : "Caption"}</p>
          <p className="mt-1 min-h-[4.5rem] rounded-xl bg-chalk p-3 leading-relaxed text-ink">
            {typed(shop.video.caption, cap)}
          </p>
        </div>
        <ul className="space-y-1">
          {EXTRAS[shop.id].steps.map((st, i) => (
            <li key={st} className={"flex gap-2 text-sm text-ink/80 transition-opacity " + (bar > 0.2 + i * 0.3 ? "opacity-100" : "opacity-0")}>
              <span className="text-mint">✓</span>
              {st}
            </li>
          ))}
        </ul>
        <ul className="space-y-2">
          {platforms.map((name, i) => {
            const posted = f > 0.62 + i * 0.12;
            return (
              <li key={name} className="flex items-center justify-between rounded-xl border border-ink/10 px-4 py-2.5">
                <span className="font-medium text-ink">{name}</span>
                <span
                  className={
                    "rounded-full px-2.5 py-0.5 text-xs font-medium transition " +
                    (posted ? "bg-mint text-on-mint" : "bg-chalk text-ink/50")
                  }
                >
                  {posted ? "Posted" : "Scheduled"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Tick({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <li className={"flex gap-2 text-sm text-ink/80 transition-opacity duration-300 " + (on ? "opacity-100" : "opacity-0")}>
      <span className="text-mint">✓</span>
      {children}
    </li>
  );
}

function Website({ shop, f }: { shop: (typeof SHOPS)[number]; f: number }) {
  const m = MORE[shop.id];
  const banner = seg(f, 0.2, 0.6);
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-5">
      <div className="flex">
        <div className="max-w-[85%]">
          <p className="mb-1 text-xs text-ink/50">Text from you</p>
          <p className="rounded-2xl rounded-bl-sm bg-chalk px-4 py-2 text-sm leading-relaxed text-ink">{m.owner}</p>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-xl ring-1 ring-ink/10">
        <div className="flex items-center gap-2 border-b border-ink/10 bg-chalk px-3 py-1.5">
          <span className="truncate rounded-md bg-panel px-2 py-0.5 text-xs text-ink/60">{m.domain}</span>
        </div>
        <div className={"px-4 py-2.5 text-sm font-medium transition-colors " + (banner > 0 ? "bg-ink text-on-ink" : "bg-chalk text-ink/30")}>
          {banner > 0 ? typed(m.banner, banner) : "Banner: none"}
          {banner > 0 && banner < 1 && <span className="ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 bg-on-ink motion-safe:animate-pulse" />}
        </div>
        <div className="space-y-2 p-4">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-ink">{shop.name}</p>
          <span className="block h-2 w-3/4 rounded-full bg-ink/10" />
          <span className="block h-2 w-2/3 rounded-full bg-ink/10" />
          <span className="block h-2 w-1/2 rounded-full bg-ink/10" />
        </div>
      </div>
      <ul className="hidden space-y-1 sm:block">
        <Tick on={f > 0.62}>Website banner updated</Tick>
        <Tick on={f > 0.7}>Google opening hours updated</Tick>
        <Tick on={f > 0.78}>Ready to answer questions about it</Tick>
      </ul>
    </div>
  );
}

function Review({ shop, f }: { shop: (typeof SHOPS)[number]; f: number }) {
  const r = MORE[shop.id].review;
  const reply = seg(f, 0.2, 0.65);
  const posted = f > 0.75;
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-5">
      <div className="rounded-xl bg-chalk p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-sm tracking-widest text-ink" aria-label="5 out of 5 stars">★★★★★</p>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-ink/80 sm:text-base">{r.text}</p>
      </div>
      <div className="ml-6 rounded-xl border border-ink/15 p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink/50">Reply from {shop.name}</p>
          <span className={"rounded-full px-2.5 py-0.5 text-xs font-medium transition " + (posted ? "bg-mint text-on-mint" : "bg-chalk text-ink/50")}>
            {posted ? "Posted" : "Writing"}
          </span>
        </div>
        <p className="mt-1.5 min-h-[3rem] text-sm leading-relaxed text-ink sm:text-base">{typed(r.reply, reply)}</p>
      </div>
      <ul className="mt-auto hidden space-y-1 sm:block">
        <Tick on={f > 0.1}>5 stars and kind words, so it&apos;s routine</Tick>
        <Tick on={f > 0.3}>Used their name and what they mentioned</Tick>
        <Tick on={f > 0.78}>Unhappy reviews always come to you first</Tick>
      </ul>
    </div>
  );
}

function Recap({ shop, f }: { shop: (typeof SHOPS)[number]; f: number }) {
  const m = MORE[shop.id];
  const count = seg(f, 0.05, 0.5);
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-5">
      <p className="text-xs text-ink/50">Message to you, 11:00 pm</p>
      <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-ink sm:text-xl">Your day at {shop.name}</p>
      <div className="grid grid-cols-3 gap-2">
        {m.recap.map((st) => (
          <div key={st.label} className="rounded-xl bg-chalk p-3">
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-ink sm:text-3xl">{Math.round(st.value * count)}</p>
            <p className="mt-0.5 text-xs leading-tight text-ink/60">{st.label}</p>
          </div>
        ))}
      </div>
      <div className={"rounded-xl border-l-4 border-ink bg-chalk px-4 py-3 transition-opacity duration-300 " + (f > 0.55 ? "opacity-100" : "opacity-0")}>
        <p className="font-[family-name:var(--font-display)] font-semibold text-ink">Needs you tomorrow</p>
        <ul className="mt-1 space-y-0.5 text-sm text-ink/75">
          {m.needsYou.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
