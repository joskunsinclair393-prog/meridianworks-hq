"use client";

import { useEffect, useRef, useState } from "react";
import Ghost, { type GhostMood } from "@/components/Ghost";
import Headphones from "./Headphones";
import { PHOTOS } from "./photos";

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const typed = (s: string, f: number) => s.slice(0, Math.round(s.length * f));

const SHOP = "Lowkey Audio";
const DOMAIN = "lowkeyaudio.shop";

const STEPS: { title: string; say: string; done?: string; mood: GhostMood }[] = [
  { title: "You tell me what you sell.", say: "Three quick questions and I have what I need.", mood: "calm" },
  { title: "I plan the pages.", say: "A clear homepage, your products, a designer and a checkout.", mood: "thinking" },
  { title: "I write and design it.", say: "Your words, your look. Black and white, like you asked.", mood: "happy" },
  { title: "I add your products.", say: "Every product gets a photo, a price and a short description.", mood: "calm" },
  { title: "Customers make it theirs.", say: "They pick a finish, type an engraving and see it right away.", mood: "happy" },
  { title: "Then I launch it.", say: "Checking every page on phones and computers…", done: "You're live, and the first order is in!", mood: "wave" },
];
const N = STEPS.length;

const CHAT: { from: "you" | "puff"; text: string }[] = [
  { from: "you", text: "I design my own headphones. Over-ear and earbuds, and you can get them engraved. Can you make me a website?" },
  { from: "puff", text: "Sure! What's the shop called?" },
  { from: "you", text: "Lowkey Audio" },
  { from: "puff", text: "What do they cost?" },
  { from: "you", text: "$79 to $189" },
  { from: "puff", text: "And how should it look?" },
  { from: "you", text: "Clean. Black and white." },
];

const PRODUCTS: { name: string; price: string; photo: keyof typeof PHOTOS; finish: "black" | "silver" | "white" }[] = [
  { name: "Studio over-ear", price: "$189", photo: "studio", finish: "black" },
  { name: "Everyday wireless", price: "$129", photo: "everyday", finish: "silver" },
  { name: "Travel earbuds", price: "$79", photo: "earbuds", finish: "white" },
];

// A real photo when one is in place, otherwise the drawn stand-in.
function Shot({ id, alt, fallback, className = "" }: { id: keyof typeof PHOTOS; alt: string; fallback: React.ReactNode; className?: string }) {
  const src = PHOTOS[id];
  if (!src) return <div className={"grid place-items-center " + className}>{fallback}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={"object-cover grayscale " + className} />;
}

// Where the site preview scrolls to for each step (px from the top of the mini site).
const FOCUS = [0, 0, 0, 250, 400, 0];

export default function SiteBuilder() {
  const wrap = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / (r.height - window.innerHeight)));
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

  const step = Math.min(N - 1, Math.floor(p * N));
  const f = seg(p, step / N + 0.01, (step + 1) / N - 0.03);
  const live = step === N - 1 && f > 0.45;
  const st = STEPS[step];
  const say = live && st.done ? st.done : st.say;
  const mood: GhostMood = live ? "happy" : st.mood;

  return (
    <div ref={wrap} className="relative h-[720vh] bg-night text-white">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-5 pb-6 pt-24 sm:px-10 sm:pt-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_72%_50%,rgba(255,255,255,0.07),transparent_70%)]" />
        <div className="mx-auto grid w-full max-w-6xl items-center gap-5 md:grid-cols-[1fr_1.25fr] md:gap-12">
          {/* copy */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50 sm:text-sm">
              Example: a website for {SHOP}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-sm font-semibold text-white/70 sm:mt-3 sm:text-base">
              Step {step + 1} of {N}
            </p>
            <div className="mt-1 grid">
              {STEPS.map((s, i) => (
                <h2
                  key={s.title}
                  aria-hidden={step !== i}
                  className={
                    "[grid-area:1/1] font-[family-name:var(--font-display)] text-2xl font-bold leading-[1.02] tracking-tight transition-opacity duration-300 sm:text-5xl md:min-h-[2.04em] " +
                    (step === i ? "opacity-100" : "pointer-events-none opacity-0")
                  }
                >
                  {s.title}
                </h2>
              ))}
            </div>
            <div className="mt-2 flex items-end gap-2 sm:mt-4 sm:gap-3">
              <span className="sm:hidden">
                <Ghost mood={mood} size={36} float={false} />
              </span>
              <span className="hidden sm:block">
                <Ghost mood={mood} size={72} />
              </span>
              <p
                key={say}
                aria-live="polite"
                className="line-clamp-3 max-w-sm rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[13px] font-medium leading-snug text-night shadow-[0_0_32px_rgba(255,255,255,0.18)] motion-safe:animate-[rise_0.25s_ease-out] sm:px-4 sm:py-3 sm:text-base"
              >
                {say}
              </p>
            </div>
            <ol className="mt-6 hidden gap-1.5 sm:flex" aria-hidden>
              {STEPS.map((s, i) => (
                <li key={s.title} className={"h-1.5 flex-1 rounded-full transition-colors " + (i <= step ? "bg-white" : "bg-white/20")} />
              ))}
            </ol>
          </div>

          {/* browser */}
          <div className="relative h-[min(44vh,460px)] overflow-hidden ui-dark rounded-2xl bg-panel text-ink shadow-2xl shadow-black/60 ring-1 ring-white/10 md:h-[min(62vh,520px)]">
            <div className="flex items-center gap-2 border-b border-ink/10 bg-chalk px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="ml-3 truncate rounded-md bg-panel px-2.5 py-0.5 text-xs text-ink/60">
                {live ? DOMAIN : step === 0 ? "New website" : `Draft · ${SHOP}`}
              </span>
              <span
                className={
                  "ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold transition " +
                  (live ? "bg-ink text-on-ink" : "bg-panel text-ink/50")
                }
              >
                {live ? "Live" : step === 0 ? "Planning" : "Building"}
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 top-[45px] overflow-hidden">
              {step === 0 ? <Brief f={f} /> : <MiniSite step={step} f={f} live={live} />}
            </div>
          </div>
        </div>
        <p className="relative mx-auto mt-5 w-full max-w-6xl text-xs text-white/50">
          Scripted demonstration. {SHOP} is a made-up shop, and Puff can&apos;t build websites yet.
        </p>
      </div>
    </div>
  );
}

function Brief({ f }: { f: number }) {
  const shown = Math.min(CHAT.length, Math.floor(f * (CHAT.length + 0.5)) + 1);
  return (
    <div className="flex h-full flex-col justify-end gap-2 p-4 sm:p-5">
      {CHAT.slice(0, shown).map((m, i) => (
        <div key={i} className={m.from === "you" ? "flex justify-end" : "flex items-end gap-2"}>
          {m.from === "puff" && <Ghost size={26} float={false} glow={false} />}
          <p
            className={
              "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed motion-safe:animate-[rise_0.25s_ease-out] " +
              (m.from === "you" ? "rounded-br-sm bg-mint text-on-mint" : "rounded-bl-sm bg-chalk text-ink")
            }
          >
            {m.text}
          </p>
        </div>
      ))}
    </div>
  );
}

// Grey placeholder bar used while a section is still a wireframe.
const Bar = ({ w, h = "h-2.5" }: { w: string; h?: string }) => <span className={"block rounded-full bg-ink/10 " + h + " " + w} />;

function MiniSite({ step, f, live }: { step: number; f: number; live: boolean }) {
  const hero = step > 2 || (step === 2 && f > 0.05);
  const heroText = step > 2 ? 1 : step === 2 ? seg(f, 0.1, 0.7) : 0;
  const products = step > 3 ? 3 : step === 3 ? [0.15, 0.4, 0.65].filter((t) => f > t).length : 0;
  const custom = step > 4 || (step === 4 && f > 0.05);
  const name = step > 4 ? "MAYA" : step === 4 ? typed("MAYA", seg(f, 0.3, 0.65)) : "";
  const finishes = ["black", "silver", "white"] as const;
  const finish = step === 4 && f < 0.2 ? 0 : 1;
  const sectionIn = (on: boolean) => "transition-opacity duration-500 " + (on ? "opacity-100" : "opacity-60");

  return (
    <div className="relative h-full">
      <div
        className="transition-transform duration-700 ease-out"
        style={{ transform: `translateY(-${FOCUS[step]}px)` }}
      >
        {/* nav */}
        <div className="flex h-10 items-center justify-between border-b border-ink/10 px-4">
          {step >= 2 ? (
            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-ink">{SHOP}</span>
          ) : (
            <Bar w="w-20" />
          )}
          <div className="flex gap-3">
            {["Shop", "Design", "Teams"].map((l) =>
              step >= 2 ? (
                <span key={l} className="text-xs text-ink/60">{l}</span>
              ) : (
                <Bar key={l} w="w-8" h="h-2" />
              ),
            )}
          </div>
        </div>

        {/* hero */}
        <div className={"grid h-[210px] grid-cols-[1.2fr_1fr] items-center gap-3 px-4 " + sectionIn(hero)}>
          <div>
            {hero ? (
              <>
                <p className="font-[family-name:var(--font-display)] text-xl font-bold leading-tight text-ink sm:text-2xl">
                  {typed("Sound that stays out of your way.", heroText)}
                </p>
                <p className={"mt-2 text-xs text-ink/60 transition-opacity sm:text-sm " + (heroText > 0.8 ? "opacity-100" : "opacity-0")}>
                  Designed in-house. Engraving is free.
                </p>
                <span className={"mt-3 inline-block rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-on-ink transition-opacity " + (heroText >= 1 ? "opacity-100" : "opacity-0")}>
                  Shop headphones
                </span>
              </>
            ) : (
              <div className="space-y-2">
                <Bar w="w-11/12" h="h-4" />
                <Bar w="w-3/4" h="h-4" />
                <Bar w="w-1/2" />
                <Bar w="w-20" h="h-6" />
              </div>
            )}
          </div>
          <div className="relative h-[170px] overflow-hidden rounded-xl bg-chalk">
            {hero ? (
              <Shot
                id="hero"
                alt="A person wearing over-ear headphones"
                fallback={<Headphones size={130} />}
                className="h-full w-full motion-safe:animate-[rise_0.5s_ease-out]"
              />
            ) : (
              <span className="grid h-full place-items-center text-xs text-ink/30">Photo</span>
            )}
          </div>
        </div>

        {/* products */}
        <div className="h-[200px] border-t border-ink/10 px-4 pt-4">
          {step >= 3 ? (
            <p className="mb-2 font-[family-name:var(--font-display)] text-sm font-semibold text-ink">Bestsellers</p>
          ) : (
            <Bar w="w-24" h="h-3" />
          )}
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PRODUCTS.map((pr, i) =>
              i < products ? (
                <div key={pr.name} className="rounded-lg bg-chalk p-2 motion-safe:animate-[rise_0.35s_ease-out]">
                  <Shot
                    id={pr.photo}
                    alt={`Someone using the ${pr.name}`}
                    fallback={<Headphones size={80} finish={pr.finish} />}
                    className="h-[86px] w-full overflow-hidden rounded-md"
                  />
                  <p className="mt-1 truncate text-[11px] font-semibold text-ink sm:text-xs">{pr.name}</p>
                  <p className="text-[11px] text-ink/60 sm:text-xs">{pr.price}</p>
                </div>
              ) : (
                <div key={pr.name} className="space-y-1.5 rounded-lg border border-dashed border-ink/15 p-2">
                  <div className="h-[86px] rounded-md bg-ink/5" />
                  <Bar w="w-3/4" h="h-2" />
                  <Bar w="w-1/3" h="h-2" />
                </div>
              ),
            )}
          </div>
        </div>

        {/* customizer */}
        <div className="grid h-[220px] grid-cols-[1fr_1.1fr] items-center gap-4 border-t border-ink/10 px-4">
          <div className="grid h-[180px] place-items-center rounded-xl bg-chalk">
            {custom ? <Headphones size={160} finish={finishes[finish]} engraving={name} /> : <span className="text-xs text-ink/30">Preview</span>}
          </div>
          {custom ? (
            <div className="space-y-3">
              <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-ink">Make them yours</p>
              <div>
                <p className="text-[11px] text-ink/50">Engraving</p>
                <p className="mt-0.5 rounded-md border border-ink/20 px-2 py-1 font-mono text-xs text-ink">
                  {name}
                  <span className="ml-0.5 inline-block h-3 w-0.5 translate-y-0.5 bg-ink motion-safe:animate-pulse" />
                </p>
              </div>
              <div>
                <p className="text-[11px] text-ink/50">Finish</p>
                <div className="mt-1 flex gap-1.5">
                  {finishes.map((c, i) => (
                    <span
                      key={c}
                      title={c}
                      className={"h-5 w-5 rounded-full border border-ink/30 ring-2 ring-offset-1 ring-offset-panel " + (i === finish ? "ring-ink" : "ring-transparent")}
                      style={{ background: { black: "#111", silver: "#bdbdbd", white: "#fafafa" }[c] }}
                    />
                  ))}
                </div>
              </div>
              <span className="inline-block rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-on-ink">Add to cart · $189</span>
            </div>
          ) : (
            <div className="space-y-2">
              <Bar w="w-2/3" h="h-3" />
              <Bar w="w-full" h="h-6" />
              <Bar w="w-1/2" h="h-5" />
              <Bar w="w-24" h="h-6" />
            </div>
          )}
        </div>
      </div>

      {/* first order */}
      <div
        className={
          "absolute bottom-3 right-3 max-w-[16rem] rounded-xl bg-ink px-4 py-3 text-on-ink shadow-2xl transition-all duration-500 " +
          (live && f > 0.6 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0")
        }
      >
        <p className="text-xs opacity-70">New order #1001</p>
        <p className="text-sm font-semibold">Studio over-ear, silver, &ldquo;MAYA&rdquo;, $189</p>
      </div>
    </div>
  );
}
