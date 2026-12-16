"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { APPROVALS, JOBS, KINDS, TONES, buildPlan, describe, type Answers, type Group } from "@/lib/plan";
import Ghost from "@/components/Ghost";
import { AutonomyMeter, Mark, TONE_SAMPLES, ui } from "./visuals";

type Step =
  | { id: "name" | "city"; q: string; hint: string; type: "text"; placeholder: string }
  | { id: "kind" | "tone" | "approval"; q: string; hint: string; type: "choice"; options: string[] }
  | { id: "url"; q: string; hint: string; type: "url" }
  | { id: "jobs"; q: string; hint: string; type: "multi"; options: string[] };

const STEPS: Step[] = [
  { id: "name", q: "What's your business called?", hint: "This is the name your AI employee will use with customers.", type: "text", placeholder: "Rye & Co. Bakery" },
  { id: "kind", q: "What kind of business is it?", hint: "Pick the closest one.", type: "choice", options: KINDS },
  { id: "url", q: "What's your website address?", hint: "So it can learn your hours, prices and services.", type: "url" },
  { id: "city", q: "Where are you based?", hint: "Town or city is enough.", type: "text", placeholder: "Austin, Texas" },
  { id: "jobs", q: "What should it take off your plate?", hint: "Pick as many as you like.", type: "multi", options: JOBS },
  { id: "tone", q: "How should it sound?", hint: "It will write like this in every message.", type: "choice", options: TONES },
  { id: "approval", q: "How much should it do without asking you?", hint: "You can change this any time.", type: "choice", options: APPROVALS },
];

const EMPTY: Answers = { name: "", kind: "", url: "", noSite: false, city: "", jobs: [], tone: "", approval: "" };

// Progress is kept in this browser only, so a refresh picks up where the owner left off.
const SAVE_KEY = "meridian-onboarding-v1";
type Saved = { i: number; a: Answers; done: boolean; groups: Group[]; ai: boolean };

function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Saved>;
    if (!v || typeof v !== "object" || !v.a || typeof v.a !== "object") return null;
    const a: Answers = { ...EMPTY, ...v.a, jobs: Array.isArray(v.a.jobs) ? v.a.jobs.filter((j) => typeof j === "string") : [] };
    for (const k of ["name", "kind", "url", "city", "tone", "approval"] as const) if (typeof a[k] !== "string") a[k] = "";
    a.noSite = a.noSite === true;
    const i = Number.isInteger(v.i) ? Math.min(Math.max(v.i as number, 0), STEPS.length - 1) : 0;
    const groups = Array.isArray(v.groups) ? v.groups.filter((g) => g && typeof g.title === "string" && Array.isArray(g.items)) : [];
    return { i, a, done: v.done === true && groups.length > 0, groups, ai: v.ai === true };
  } catch {
    return null;
  }
}

function normalizeUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withProto);
    return u.hostname.includes(".") ? u.hostname.replace(/^www\./, "") + (u.pathname === "/" ? "" : u.pathname) : null;
  } catch {
    return null;
  }
}

const noSubscribe = () => () => {};

// The page is prerendered without a browser, so wait for the browser before reading saved progress.
export default function Wizard() {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!inBrowser) return <main className="ui-dark min-h-screen bg-night" aria-busy="true" />;
  return <WizardForm />;
}

function WizardForm() {
  const [saved] = useState(loadSaved);
  const [i, setI] = useState(saved?.i ?? 0);
  const [a, setA] = useState<Answers>(saved?.a ?? EMPTY);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"ask" | "working" | "done">(saved?.done ? "done" : "ask");
  const [groups, setGroups] = useState<Group[]>(saved?.done ? saved.groups : []);
  const [ai, setAi] = useState(saved?.done ? saved.ai : false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Save after every change. A refresh while the plan is being built returns to the last question.
  useEffect(() => {
    try {
      const data: Saved = { i, a, done: phase === "done", groups: phase === "done" ? groups : [], ai };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked: carry on without saving */
    }
  }, [i, a, phase, groups, ai]);

  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  function valid(): string {
    switch (step.id) {
      case "name": return a.name.trim() ? "" : "Enter your business name to continue.";
      case "city": return a.city.trim() ? "" : "Enter where you're based to continue.";
      case "kind": return a.kind ? "" : "Pick one to continue.";
      case "tone": return a.tone ? "" : "Pick one to continue.";
      case "approval": return a.approval ? "" : "Pick one to continue.";
      case "jobs": return a.jobs.length ? "" : "Pick at least one to continue.";
      case "url":
        if (a.noSite) return "";
        return normalizeUrl(a.url) ? "" : "Enter an address like ryeandco.com, or choose “I don't have a website”.";
    }
  }

  async function finish(final: Answers) {
    setPhase("working");
    let result: Group[] | null = null;
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description: describe(final) }),
      });
      if (res.ok) {
        const data = (await res.json()) as { taskGroups?: Group[] };
        if (Array.isArray(data.taskGroups) && data.taskGroups.length) {
          result = data.taskGroups.filter((g) => g && typeof g.title === "string" && Array.isArray(g.items));
        }
      }
    } catch {
      /* fall through to the built-in plan */
    }
    setAi(!!result?.length);
    setGroups(result?.length ? result : buildPlan(final));
    setPhase("done");
  }

  function next() {
    const err = valid();
    setError(err);
    if (err) return;
    let cur = a;
    if (step.id === "url" && !a.noSite) {
      cur = { ...a, url: normalizeUrl(a.url) ?? a.url };
      setA(cur);
    }
    if (last) finish(cur);
    else setI(i + 1);
  }

  function back() {
    setError("");
    setI(Math.max(0, i - 1));
  }

  function restart() {
    try { window.localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    setGroups([]);
    setAi(false);
    setA(EMPTY);
    setI(0);
    setPhase("ask");
    setError("");
  }

  const shell = "ui-dark min-h-screen bg-night text-white";

  if (phase === "working") {
    return (
      <main className={shell + " flex items-center justify-center px-5"}>
        <div className="rounded-3xl bg-panel p-10 text-center text-ink ring-1 ring-white/10 shadow-2xl shadow-black/50">
          <Ghost mood="thinking" size={96} className="mx-auto mb-6" />
          <p className="font-[family-name:var(--font-display)] text-2xl font-bold">Building your plan…</p>
          <p className="mt-2 text-ink/70" aria-live="polite">Working out what your AI employee will handle for {a.name.trim().replace(/\.+$/, "")}.</p>
        </div>
      </main>
    );
  }

  if (phase === "done") {
    const rows: [string, string][] = [
      ["Business", a.name],
      ["Type", ui(a.kind).label],
      ["Website", a.noSite ? "No website yet" : a.url],
      ["Location", a.city],
      ["Voice", ui(a.tone).label],
      ["Approval", ui(a.approval).label],
    ];
    return (
      <main className={shell + " px-5 py-10 sm:py-16"}>
        <div className="mx-auto max-w-4xl">
          <Link href="/" className="flex w-fit items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold"><Ghost size={28} float={false} />Meridian</Link>
          <Ghost mood="happy" size={88} className="mt-10" />
          <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Here&apos;s your AI employee for {a.name.trim().replace(/\.+$/, "")}.
          </h1>

          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-ink/10 text-ink ring-1 ring-white/10 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="bg-panel px-5 py-4">
                <dt className="text-sm text-ink/60">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">What it will handle</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {groups.map((g) => (
              <div key={g.title} className="rounded-2xl bg-panel p-5 text-ink ring-1 ring-white/10">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold">{g.title}</h3>
                <ul className="mt-3 space-y-2 text-ink/85">
                  {g.items.map((it) => (
                    <li key={it} className="flex gap-2"><span className="text-mint">✓</span>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-8 max-w-2xl rounded-2xl bg-white/10 p-4 text-sm leading-relaxed text-white/80">
            This is an early demo. Nothing has been set up or sent, and your answers stay in this browser tab.
            {ai ? " This plan was written by AI from your answers." : " This plan was built from your answers."} It
            handles business tasks only and never gives medical, legal or financial advice.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={restart} className="btn-glow rounded-full px-7 py-3.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint">
              Start over
            </button>
            <Link href="/" className="rounded-full bg-white/10 px-7 py-3.5 font-semibold text-white ring-1 ring-white/25 hover:ring-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint">
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const choiceBtn = (on: boolean) =>
    "w-full rounded-2xl px-5 py-3.5 text-left font-medium ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint " +
    (on ? "bg-ink text-on-ink ring-ink" : "bg-panel ring-ink/15 hover:ring-ink/50");

  const tile = (on: boolean) =>
    "relative flex h-full flex-col rounded-2xl text-left ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint " +
    (on ? "bg-ink text-on-ink ring-ink shadow-[0_0_28px_rgba(255,255,255,0.16)]" : "bg-panel ring-ink/12 hover:bg-chalk/60 hover:ring-ink/35");
  const iconWrap = (on: boolean) =>
    "grid h-11 w-11 shrink-0 place-items-center rounded-xl transition " + (on ? "bg-on-ink text-ink" : "bg-chalk text-ink");
  const sub = (on: boolean) => (on ? "text-on-ink/60" : "text-ink/55");
  const bubble = (on: boolean) => (on ? "bg-on-ink/10" : "bg-chalk");
  const pick = (id: "kind" | "tone" | "approval", o: string) => { setA({ ...a, [id]: o }); setError(""); };

  return (
    <main className={shell + " flex flex-col px-5 pb-10 pt-6"}>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <Link href="/" className="flex w-fit items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold"><Ghost size={28} float={false} />Meridian</Link>
        <span className="text-sm font-medium text-white/70">{i + 1} of {STEPS.length}</span>
      </header>
      <div className="mx-auto mt-4 flex w-full max-w-3xl gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={i + 1} aria-label="Progress">
        {STEPS.map((s, n) => (
          <span key={s.id} className={"h-1.5 flex-1 rounded-full " + (n <= i ? "bg-sun" : "bg-white/20")} />
        ))}
      </div>

      <form
        key={step.id}
        onSubmit={(e) => { e.preventDefault(); next(); }}
        className="mx-auto mt-8 w-full max-w-3xl flex-1 motion-safe:animate-[rise_0.25s_ease-out]"
      >
        <div className="rounded-3xl bg-panel p-6 text-ink shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:p-9">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{step.q}</h1>
          <p className="mt-2 text-ink/70">{step.hint}</p>

          <div className="mt-7 space-y-2.5">
            {step.type === "text" && (
              <input
                ref={inputRef}
                autoFocus
                value={a[step.id]}
                onChange={(e) => { setA({ ...a, [step.id]: e.target.value }); setError(""); }}
                placeholder={step.placeholder}
                aria-label={step.q}
                aria-invalid={!!error}
                className="w-full rounded-2xl border border-ink/20 bg-transparent px-5 py-4 text-lg placeholder:text-ink/35 focus:border-mint focus:outline-none focus:ring-2 focus:ring-mint/30"
              />
            )}
            {step.type === "url" && (
              <>
                <input
                  autoFocus
                  disabled={a.noSite}
                  value={a.url}
                  onChange={(e) => { setA({ ...a, url: e.target.value }); setError(""); }}
                  placeholder="ryeandco.com"
                  aria-label={step.q}
                  aria-invalid={!!error}
                  inputMode="url"
                  className="w-full rounded-2xl border border-ink/20 bg-transparent px-5 py-4 text-lg placeholder:text-ink/35 focus:border-mint focus:outline-none focus:ring-2 focus:ring-mint/30 disabled:bg-chalk disabled:opacity-50"
                />
                <button
                  type="button"
                  aria-pressed={a.noSite}
                  onClick={() => { setA({ ...a, noSite: !a.noSite }); setError(""); }}
                  className={choiceBtn(a.noSite)}
                >
                  I don&apos;t have a website
                </button>
              </>
            )}
            {step.type === "choice" && step.id === "kind" && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {step.options.map((o) => {
                  const on = a.kind === o, m = ui(o);
                  return (
                    <button type="button" key={o} aria-pressed={on} onClick={() => pick("kind", o)} className={tile(on) + " min-h-36 p-4"}>
                      <span className="flex items-start justify-between">
                        <span className={iconWrap(on)}>{m.icon}</span>
                        <Mark on={on} />
                      </span>
                      <span className="mt-4 font-semibold leading-tight">{m.label}</span>
                      <span className={"mt-1 text-xs leading-snug " + sub(on)}>{m.sub}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {step.type === "multi" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {step.options.map((o) => {
                  const on = a.jobs.includes(o), m = ui(o);
                  return (
                    <button
                      type="button"
                      key={o}
                      aria-pressed={on}
                      onClick={() => { setA({ ...a, jobs: on ? a.jobs.filter((j) => j !== o) : [...a.jobs, o] }); setError(""); }}
                      className={tile(on) + " flex-row items-center gap-3.5 p-3.5"}
                    >
                      <span className={iconWrap(on)}>{m.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-tight">{m.label}</span>
                        <span className={"mt-0.5 block text-xs leading-snug " + sub(on)}>{m.sub}</span>
                      </span>
                      <Mark on={on} multi />
                    </button>
                  );
                })}
              </div>
            )}
            {step.type === "choice" && step.id === "tone" && (
              <div className="grid gap-3 sm:grid-cols-3">
                {step.options.map((o) => {
                  const on = a.tone === o, m = ui(o);
                  return (
                    <button type="button" key={o} aria-pressed={on} onClick={() => pick("tone", o)} className={tile(on) + " p-4"}>
                      <span className="flex items-start justify-between gap-3">
                        <span>
                          <span className="block font-semibold leading-tight">{m.label}</span>
                          <span className={"mt-0.5 block text-xs " + sub(on)}>{m.sub}</span>
                        </span>
                        <Mark on={on} />
                      </span>
                      <span aria-hidden="true" className="mt-4 flex flex-col gap-1.5 text-[13px] leading-snug">
                        <span className={"self-start rounded-2xl rounded-bl-md px-3 py-1.5 " + bubble(on)}>Open on Sunday?</span>
                        <span className={"self-end rounded-2xl rounded-br-md px-3 py-1.5 " + (on ? "bg-on-ink text-ink" : "bg-ink text-on-ink")}>{TONE_SAMPLES[o]}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {step.type === "choice" && step.id === "approval" && (
              <div className="grid gap-3 sm:grid-cols-3">
                {step.options.map((o) => {
                  const on = a.approval === o, m = ui(o);
                  return (
                    <button type="button" key={o} aria-pressed={on} onClick={() => pick("approval", o)} className={tile(on) + " p-4 sm:min-h-44"}>
                      <span className="flex items-start justify-between gap-3">
                        <span className="font-semibold leading-tight">{m.label}</span>
                        <Mark on={on} />
                      </span>
                      <span className={"mt-1.5 text-xs leading-snug " + sub(on)}>{m.sub}</span>
                      <AutonomyMeter option={o} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <p role="alert" className="mt-3 min-h-6 text-sm font-semibold text-white">{error}</p>

          <div className="mt-4 flex items-center justify-between">
            <button type="button" onClick={back} disabled={i === 0} className="rounded-full px-5 py-3 font-semibold text-ink/80 hover:text-ink disabled:opacity-0 focus-visible:outline-2 focus-visible:outline-mint">
              Back
            </button>
            <button type="submit" className="btn-glow rounded-full px-8 py-3.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint">
              {last ? "Build my plan" : "Next"}
            </button>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-white/60">Early demo. Your progress is saved in this browser only.</p>
      </form>
    </main>
  );
}
