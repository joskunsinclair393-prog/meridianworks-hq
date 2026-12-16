"use client";

import { useEffect, useRef, useState } from "react";
import Ghost from "@/components/Ghost";

type Msg =
  | { id: number; from: "user" | "bot"; kind: "text"; text: string }
  | { id: number; from: "bot"; kind: "slots"; slots: string[]; picked?: string }
  | { id: number; from: "bot"; kind: "card"; day: string; date: string; time: string }
  | { id: number; from: "bot"; kind: "handoff"; text: string };

type NewMsg = Msg extends infer M ? (M extends { id: number } ? Omit<M, "id"> : never) : never;

const SUGGESTIONS = ["Book a cleaning", "Do you take Delta Dental?", "My tooth hurts"];
const SLOTS = ["Thu 9:30 am", "Thu 2:00 pm", "Fri 8:15 am"];

function replyTo(text: string): NewMsg[] {
  const t = text.toLowerCase();
  if (/hurt|pain|swell|bleed|chip|broken|emergency/.test(t)) {
    return [
      {
        from: "bot",
        kind: "handoff",
        text: "I can't tell what's causing that, and I won't guess. I've flagged this as urgent and our front desk will call you within 15 minutes. If your face is swelling or you have trouble breathing, call 911.",
      },
    ];
  }
  if (/book|clean|appoint|schedul|visit/.test(t)) {
    return [
      { from: "bot", kind: "text", text: "Happy to. These are open for a cleaning and exam:" },
      { from: "bot", kind: "slots", slots: SLOTS },
    ];
  }
  if (/insur|delta|cigna|aetna|cover|plan/.test(t)) {
    return [
      {
        from: "bot",
        kind: "text",
        text: "Yes, we work with Delta Dental, Cigna and Aetna. Send me your plan and member ID and I'll check your benefits before you come in.",
      },
    ];
  }
  if (/hour|open|close|when/.test(t)) {
    return [
      { from: "bot", kind: "text", text: "We're open Mon to Fri, 8 am to 5 pm, and Saturdays by appointment." },
    ];
  }
  return [
    {
      from: "bot",
      kind: "text",
      text: "I've passed that to the team and they'll text you back today. Want me to book a visit in the meantime?",
    },
  ];
}

export default function ChatWidget({ clinic = "Bright Smile Dental" }: { clinic?: string }) {
  const [open, setOpen] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 1,
      from: "bot",
      kind: "text",
      text: `Hi, I'm the front desk assistant at ${clinic}. I can book visits, check insurance and answer questions about the practice.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const nextId = useRef(2);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, typing, open]);

  function push(items: NewMsg[]) {
    setMsgs((m) => [...m, ...items.map((i) => ({ ...i, id: nextId.current++ }) as Msg)]);
  }

  function send(text: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    push([{ from: "user", kind: "text", text: clean }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      push(replyTo(clean));
    }, 700);
  }

  function pickSlot(id: number, slot: string) {
    if (typing) return;
    setMsgs((m) =>
      m.map((x) => (x.id === id && x.kind === "slots" ? { ...x, picked: slot } : x)),
    );
    push([{ from: "user", kind: "text", text: slot }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const day = slot.startsWith("Thu") ? "Thu" : "Fri";
      push([
        { from: "bot", kind: "text", text: "You're booked. I'll text you a reminder the day before." },
        {
          from: "bot",
          kind: "card",
          day,
          date: slot.startsWith("Thu") ? "17" : "18",
          time: slot.replace(/^\w+ /, ""),
        },
      ]);
    }, 700);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 flex items-center gap-2 btn-glow rounded-full px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
      >
        <Ghost size={26} float={false} />
        Chat with us
      </button>
    );
  }

  return (
    <section
      aria-label={`Chat with ${clinic}`}
      className="fixed inset-x-0 bottom-0 ui-dark flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl bg-panel text-ink shadow-2xl ring-1 ring-ink/10 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:w-[380px] sm:rounded-2xl"
    >
      <header className="flex items-center justify-between bg-night px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/15">
            <Ghost size={30} />
          </span>
          <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold leading-tight">
            {clinic}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/70">
            <span className="h-2 w-2 rounded-full bg-mint" />
            Front desk, replies in seconds
          </p>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          aria-label="Close chat"
          className="rounded-md p-1 text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-panel px-4 py-4" aria-live="polite">
        {msgs.map((m) => {
          if (m.kind === "text") {
            const mine = m.from === "user";
            return (
              <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                <p
                  className={
                    mine
                      ? "max-w-[80%] rounded-2xl rounded-br-sm bg-mint px-4 py-2.5 text-on-mint"
                      : "max-w-[85%] rounded-2xl rounded-bl-sm bg-chalk px-4 py-2.5 leading-relaxed text-ink"
                  }
                >
                  {m.text}
                </p>
              </div>
            );
          }
          if (m.kind === "slots") {
            return (
              <div key={m.id} className="flex flex-wrap gap-2">
                {m.slots.map((s) => (
                  <button
                    key={s}
                    disabled={!!m.picked}
                    onClick={() => pickSlot(m.id, s)}
                    className={
                      "rounded-full border-2 px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint " +
                      (m.picked === s
                        ? "border-amber bg-amber text-night"
                        : m.picked
                          ? "border-ink/10 text-ink/30"
                          : "border-amber text-ink hover:bg-amber/20")
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            );
          }
          if (m.kind === "handoff") {
            return (
              <div key={m.id} className="rounded-xl border-l-4 border-ink bg-chalk px-4 py-3 text-ink">
                <p className="font-[family-name:var(--font-display)] font-semibold">Passed to our team</p>
                <p className="mt-1 leading-relaxed">{m.text}</p>
              </div>
            );
          }
          return (
            <div key={m.id} className="flex overflow-hidden rounded-xl bg-chalk text-ink">
              <div className="flex w-20 flex-col items-center justify-center border-r-2 border-dashed border-night/30 bg-sun py-4 text-night">
                <span className="text-sm">{m.day}</span>
                <span className="font-[family-name:var(--font-display)] text-3xl font-bold leading-none">
                  {m.date}
                </span>
                <span className="text-sm">Dec</span>
              </div>
              <div className="flex-1 px-4 py-4">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold">{m.time}</p>
                <p className="text-sm text-ink/70">Cleaning and exam</p>
                <p className="text-sm text-ink/70">Dr. Patel, chair 2</p>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="flex" aria-label="Typing">
            <span className="flex gap-1 rounded-2xl rounded-bl-sm bg-chalk px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full bg-ink/40 motion-safe:animate-pulse"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-ink/10 bg-panel px-4 pb-4 pt-3">
        {msgs.length < 3 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full bg-chalk px-3 py-1.5 text-sm text-ink hover:bg-ink hover:text-on-ink focus-visible:outline-2 focus-visible:outline-mint"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message"
            aria-label="Type a message"
            className="min-w-0 flex-1 rounded-full bg-transparent border border-ink/20 px-4 py-2.5 text-ink placeholder:text-ink/40 focus:border-mint focus:outline-none focus:ring-2 focus:ring-mint/30"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="btn-glow rounded-full px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            Send
          </button>
        </form>
        <p className="mt-2 text-center text-xs text-ink/50">
          Business questions only. For medical advice, call the office.
        </p>
      </div>
    </section>
  );
}
