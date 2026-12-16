"use client";

import { useEffect, useRef, useState } from "react";
import Ghost, { type GhostMood } from "@/components/Ghost";
import Headphones from "./Headphones";
import { EarbudCase, Phone } from "./Gear";
import { PHOTOS } from "./photos";

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const typed = (s: string, f: number) => s.slice(0, Math.round(s.length * f));

const SHOP = "Second Byte";
const DOMAIN = "secondbyte.shop";

const STEPS: { title: string; say: string; done?: string; mood: GhostMood }[] = [
  { title: "You tell me what you sell.", say: "Send me what you have. A few phone photos is plenty.", mood: "calm" },
  { title: "I name and brand it.", say: "A name, a logo and a look. You pick, I build.", mood: "happy" },
  { title: "I clean up your photos.", say: "Straightened, cleaned up and matched, so they look like a set.", mood: "thinking" },
  { title: "I write your listings.", say: "Each one gets a name, a condition grade and a fair price.", mood: "calm" },
  { title: "I show buyers the condition.", say: "Used gear needs trust, so every listing says exactly what they get.", mood: "happy" },
  { title: "Then I launch it.", say: "Checking every page on phones and computers…", done: "You're live, and the first order is in!", mood: "wave" },
];
const N = STEPS.length;

const CHAT: { from: "you" | "puff"; text: string; photos?: boolean }[] = [
  { from: "you", text: "I resell used Apple gear. AirPods, iPhones, that kind of thing. Here are some photos I took.", photos: true },
  { from: "puff", text: "Nice! Got a name for the shop?" },
  { from: "you", text: "Not yet. Something short?" },
  { from: "puff", text: "How about Second Byte?" },
  { from: "you", text: "Love it." },
  { from: "puff", text: "I'll keep it black and white, clean and easy to trust." },
];

type Item = { name: string; grade: "Like new" | "Good" | "Fair"; price: string; note: string; photo: keyof typeof PHOTOS; art: React.ReactNode };
const PRODUCTS: Item[] = [
  { name: "AirPods Max", grade: "Good", price: "$289", note: "Light marks. Battery 91%.", photo: "max", art: <Headphones size={76} finish="silver" /> },
  { name: "iPhone 13", grade: "Like new", price: "$379", note: "128 GB, unlocked.", photo: "phone", art: <Phone size={76} /> },
  { name: "AirPods Pro", grade: "Fair", price: "$89", note: "Scuffed case. Sound is perfect.", photo: "pro", art: <EarbudCase size={76} /> },
];

// A real photo when one is in place, otherwise the drawn stand-in.
// "raw" shows it the way the owner sent it: crooked, dim and on a busy background.
function Shot({ id, alt, fallback, raw = false, className = "" }: { id: keyof typeof PHOTOS; alt: string; fallback: React.ReactNode; raw?: boolean; className?: string }) {
  const src = PHOTOS[id];
  const look = "transition-all duration-700 " + (raw ? "-rotate-6 scale-90 brightness-75 contrast-75" : "");
  return (
    <div
      className={
        "relative overflow-hidden transition-colors duration-700 " +
        (raw ? "bg-[repeating-linear-gradient(35deg,#cfc6b8_0_6px,#b9b0a2_6px_12px)] " : "bg-chalk ") +
        className
      }
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className={"h-full w-full object-cover grayscale " + look} />
      ) : (
        <div className={"grid h-full w-full place-items-center " + look}>{fallback}</div>
      )}
    </div>
  );
}

const ExampleTag = () => (
  <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-ink/70 whitespace-nowrap px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-on-ink">
    Example<span className="hidden sm:inline"> photo</span>
  </span>
);

const Logo = ({ size = 22 }: { size?: number }) => (
  <span
    className="grid shrink-0 place-items-center rounded-md bg-ink font-[family-name:var(--font-display)] font-bold text-on-ink"
    style={{ width: size, height: size, fontSize: size * 0.42 }}
  >
    SB
  </span>
);

// Where the site preview scrolls to for each step (px from the top of the mini site).
const FOCUS = [0, 0, 200, 200, 410, 0];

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
          Scripted demonstration with AI-made example photos. {SHOP} is a made-up shop, not linked to Apple, and Puff can&apos;t build websites yet.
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
        <div key={i} className={m.from === "you" ? "flex flex-col items-end gap-1.5" : "flex items-end gap-2"}>
          {m.from === "puff" && <Ghost size={26} float={false} glow={false} />}
          {m.photos && (
            <div className="flex gap-1.5 motion-safe:animate-[rise_0.25s_ease-out]">
              {PRODUCTS.map((pr) => (
                <Shot key={pr.name} id={pr.photo} alt={`The owner's photo of ${pr.name}`} fallback={<span className="scale-50">{pr.art}</span>} raw className="h-14 w-14 rounded-lg" />
              ))}
            </div>
          )}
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

const GRADES = ["Like new", "Good", "Fair"] as const;

function MiniSite({ step, f, live }: { step: number; f: number; live: boolean }) {
  const brand = step >= 1;
  const name = step > 1 ? SHOP : step === 1 ? typed(SHOP, seg(f, 0.05, 0.4)) : "";
  const heroText = step > 1 ? 1 : step === 1 ? seg(f, 0.4, 0.9) : 0;
  // How many photos are cleaned up, and how many listings are written.
  const cleaned = step > 2 ? 3 : step === 2 ? [0.2, 0.45, 0.7].filter((t) => f > t).length : 0;
  const written = step > 3 ? 3 : step === 3 ? [0.15, 0.4, 0.65].filter((t) => f > t).length : 0;
  const detail = step > 4 || (step === 4 && f > 0.05);
  const facts = step > 4 ? 4 : step === 4 ? [0.2, 0.4, 0.6, 0.8].filter((t) => f > t).length : 0;

  return (
    <div className="relative h-full">
      <div className="transition-transform duration-700 ease-out" style={{ transform: `translateY(-${FOCUS[step]}px)` }}>
        {/* nav */}
        <div className="flex h-10 items-center justify-between border-b border-ink/10 px-4">
          {brand ? (
            <span className="flex items-center gap-2 font-[family-name:var(--font-display)] text-sm font-bold text-ink">
              <Logo />
              {name}
            </span>
          ) : (
            <Bar w="w-20" />
          )}
          <div className="flex gap-3">
            {["Shop", "Sell to us", "Warranty"].map((l) =>
              brand ? <span key={l} className="text-xs text-ink/60">{l}</span> : <Bar key={l} w="w-8" h="h-2" />,
            )}
          </div>
        </div>

        {/* hero */}
        <div className="grid h-[200px] grid-cols-[1.2fr_1fr] items-center gap-3 px-4">
          <div>
            {brand ? (
              <>
                <p className="font-[family-name:var(--font-display)] text-xl font-bold leading-tight text-ink sm:text-2xl">
                  {typed("Apple gear, second time around.", heroText)}
                </p>
                <p className={"mt-2 text-xs text-ink/60 transition-opacity sm:text-sm " + (heroText > 0.8 ? "opacity-100" : "opacity-0")}>
                  Every item checked and graded. 12-month warranty.
                </p>
                <span className={"mt-3 inline-block rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-on-ink transition-opacity " + (heroText >= 1 ? "opacity-100" : "opacity-0")}>
                  Shop used gear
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
          {step === 1 ? (
            // brand kit
            <div className="space-y-2.5 rounded-xl bg-chalk p-3 motion-safe:animate-[rise_0.4s_ease-out]">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/50">Brand kit</p>
              <div className="flex items-center gap-2">
                <Logo size={34} />
                <span className="font-[family-name:var(--font-display)] text-sm font-bold text-ink">{SHOP}</span>
              </div>
              <div className="flex gap-1.5">
                {["#0b0b0b", "#6b6b6b", "#d9d9d9", "#ffffff"].map((c) => (
                  <span key={c} className="h-5 w-5 rounded-full border border-ink/20" style={{ background: c }} />
                ))}
              </div>
              <p className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-ink">
                Aa <span className="font-[family-name:var(--font-body)] text-sm font-normal text-ink/60">Aa</span>
              </p>
            </div>
          ) : (
            <div className="relative">
              {step >= 2 && <ExampleTag />}
              {step >= 2 ? (
                <Shot id="hero" alt="AirPods Max on a plain background" fallback={<Headphones size={120} finish="silver" />} raw={step === 2 && f < 0.2} className="h-[160px] rounded-xl" />
              ) : (
                <span className="grid h-[160px] place-items-center rounded-xl bg-chalk text-xs text-ink/30">Photo</span>
              )}
            </div>
          )}
        </div>

        {/* listings */}
        <div className="h-[210px] border-t border-ink/10 px-4 pt-4">
          {step >= 2 ? (
            <p className="mb-2 font-[family-name:var(--font-display)] text-sm font-semibold text-ink">In stock now</p>
          ) : (
            <Bar w="w-24" h="h-3" />
          )}
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PRODUCTS.map((pr, i) => (
              <div key={pr.name} className={"rounded-lg p-2 " + (step >= 2 ? "bg-chalk" : "border border-dashed border-ink/15")}>
                {step >= 2 ? (
                  <div className="relative">
                    <ExampleTag />
                    <Shot id={pr.photo} alt={`${pr.name}, used`} fallback={pr.art} raw={i >= cleaned} className="h-[86px] rounded-md" />
                  </div>
                ) : (
                  <div className="h-[86px] rounded-md bg-ink/5" />
                )}
                {i < written ? (
                  <div className="motion-safe:animate-[rise_0.3s_ease-out]">
                    <p className="mt-1 truncate text-[11px] font-semibold text-ink sm:text-xs">{pr.name}</p>
                    <p className="flex items-center justify-between gap-1 text-[11px] text-ink/60 sm:text-xs">
                      <span className="truncate">{pr.grade}</span>
                      <span className="font-semibold text-ink">{pr.price}</span>
                    </p>
                    <p className="hidden truncate text-[10px] text-ink/50 sm:block">{pr.note}</p>
                  </div>
                ) : (
                  <div className="mt-1.5 space-y-1.5">
                    <Bar w="w-3/4" h="h-2" />
                    <Bar w="w-1/3" h="h-2" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* condition detail */}
        <div className="grid h-[220px] grid-cols-[1fr_1.1fr] items-center gap-4 border-t border-ink/10 px-4">
          <div className="relative">
            {detail && <ExampleTag />}
            {detail ? (
              <Shot id="detail" alt="Close-up of light marks on a used AirPods Max ear cup" fallback={<Headphones size={150} finish="silver" />} className="h-[180px] rounded-xl" />
            ) : (
              <span className="grid h-[180px] place-items-center rounded-xl bg-chalk text-xs text-ink/30">Preview</span>
            )}
          </div>
          {detail ? (
            <div className="space-y-2.5">
              <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-ink">AirPods Max</p>
              <div className="flex gap-1">
                {GRADES.map((g) => (
                  <span key={g} className={"rounded-full px-2 py-0.5 text-[10px] font-semibold " + (g === "Good" ? "bg-ink text-on-ink" : "bg-chalk text-ink/50")}>
                    {g}
                  </span>
                ))}
              </div>
              <ul className="space-y-1 text-[11px] text-ink/70 sm:text-xs">
                {["Battery health 91%", "Light marks on the cups", "In the box: case, cable", "Checked 30 ways"].map((t, i) => (
                  <li key={t} className={"flex items-center gap-1.5 transition-opacity duration-300 " + (i < facts ? "opacity-100" : "opacity-0")}>
                    <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-ink text-[8px] text-on-ink">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
              <span className="inline-block rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-on-ink">Add to cart · $289</span>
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

        <p className="border-t border-ink/10 px-4 py-3 text-[10px] text-ink/40">
          {SHOP} is an independent reseller and is not affiliated with Apple.
        </p>
      </div>

      {/* first order */}
      <div
        className={
          "absolute bottom-3 right-3 max-w-[16rem] rounded-xl bg-ink px-4 py-3 text-on-ink shadow-2xl transition-all duration-500 " +
          (live && f > 0.6 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0")
        }
      >
        <p className="text-xs opacity-70">New order #1001</p>
        <p className="text-sm font-semibold">AirPods Max, Good condition, $289</p>
      </div>
    </div>
  );
}
