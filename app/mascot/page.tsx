import type { Metadata } from "next";
import Link from "next/link";
import Ghost, { type GhostMood, type GhostVariant } from "@/components/Ghost";

export const metadata: Metadata = { title: "Pick a ghost – Meridian", robots: { index: false } };

const VARIANTS: { id: GhostVariant; name: string; note: string }[] = [
  { id: "puff", name: "Puff", note: "The classic. Round head, wavy hem." },
  { id: "mochi", name: "Mochi", note: "Short and squishy, with little feet." },
  { id: "wisp", name: "Wisp", note: "A floaty sheet with an uneven hem." },
];

const MOODS: { id: GhostMood; label: string }[] = [
  { id: "calm", label: "Calm · chat avatar" },
  { id: "thinking", label: "Thinking · building a plan" },
  { id: "happy", label: "Happy · order saved" },
  { id: "wave", label: "Wave · passing to you" },
  { id: "surprised", label: "Surprised · something unusual" },
];

export default function MascotPage() {
  return (
    <main className="min-h-screen bg-night px-5 py-10 text-white sm:py-14">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="font-[family-name:var(--font-display)] text-xl font-bold">Meridian</Link>
        <h1 className="mt-8 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">Pick a ghost.</h1>
        <p className="mt-3 max-w-xl text-white/70">Three takes on Meridian&apos;s mascot, each in the moods it would use around the product.</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {VARIANTS.map((v) => (
            <section key={v.id} className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
              <div className="flex h-52 items-center justify-center">
                <Ghost variant={v.id} size={150} title={`${v.name}, Meridian's ghost`} />
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">{v.name}</h2>
              <p className="mt-1 text-sm text-white/60">{v.note}</p>

              <ul className="mt-6 grid grid-cols-5 gap-2">
                {MOODS.map((m) => (
                  <li key={m.id} className="flex flex-col items-center gap-2 text-center">
                    <span className="grid h-16 w-full place-items-center rounded-2xl bg-white/[0.04]">
                      <Ghost variant={v.id} mood={m.id} size={44} float={false} />
                    </span>
                    <span className="text-[10px] leading-tight text-white/55">{m.label.split(" · ")[0]}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#141414] p-3 ring-1 ring-white/10">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black ring-1 ring-white/15">
                  <Ghost variant={v.id} size={26} float={false} />
                </span>
                <p className="rounded-2xl rounded-tl-md bg-white/[0.08] px-3 py-2 text-sm">Hi! I can help with hours, orders and bookings.</p>
              </div>
            </section>
          ))}
        </div>

        <ul className="mt-10 grid gap-2 text-sm text-white/60 sm:grid-cols-2 lg:grid-cols-5">
          {MOODS.map((m) => <li key={m.id}>{m.label}</li>)}
        </ul>
      </div>
    </main>
  );
}
