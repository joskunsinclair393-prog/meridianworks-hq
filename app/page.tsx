import Link from "next/link";
import Nav from "@/components/landing/Nav";
import Scroller from "@/components/landing/Scroller";
import Details from "@/components/landing/Details";
import Ghost from "@/components/Ghost";

export default function Home() {
  return (
    <div className="bg-night text-white">
      <Nav />

      <section className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-5 pb-24 pt-28 sm:px-10">
        <h1 className="max-w-4xl font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.98] tracking-tighter sm:text-7xl md:text-8xl">
          One AI employee for your whole shop.
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">
          Meridian answers your customers, works your inbox, and posts your videos. You keep running the shop.
        </p>
        <p className="mt-10 text-sm text-white/60">Scroll to follow it through a day.</p>
        <div className="absolute inset-x-0 bottom-[14%]" aria-hidden>
          <div className="relative h-px bg-white/20">
            <span className="absolute right-[24%] bottom-6 translate-x-1/2 sm:right-[14%]">
              <Ghost mood="wave" size={110} className="sm:h-[150px] sm:w-[150px]" />
            </span>
            <span className="absolute right-[24%] sm:right-[14%] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-sun shadow-[0_0_48px_12px_rgba(255,255,255,0.45)]" />
          </div>
        </div>
      </section>

      <Scroller />

      <Details />

      <section className="mx-auto max-w-4xl px-5 pb-28 pt-8 sm:px-10">
        <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          You stay in charge.
        </h2>
        <ul className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-white/80">
          <li>It asks you before it spends money, offers a discount, or says anything unusual.</li>
          <li>It never gives medical, legal or financial advice. Those questions go to you.</li>
          <li>You can see everything it sent and posted, and change how it sounds.</li>
        </ul>
        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/generate"
            className="btn-glow rounded-full px-7 py-3.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
          >
            Get started
          </Link>
          <Link
            href="/widget"
            className="rounded-full bg-white/10 px-7 py-3.5 font-semibold ring-1 ring-white/25 transition hover:ring-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
          >
            See the chat widget
          </Link>
        </div>
      </section>
    </div>
  );
}
