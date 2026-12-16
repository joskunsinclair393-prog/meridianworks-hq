import Link from "next/link";
import Nav from "@/components/landing/Nav";
import Scroller from "@/components/landing/Scroller";
import Details from "@/components/landing/Details";

export default function Home() {
  return (
    <div className="bg-[linear-gradient(180deg,#5f9fe8_0%,#8fbff1_40%,#bcdcf8_75%,#dcecfb_100%)] text-ink">
      <Nav />

      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-5 pb-16 pt-28 sm:px-10">
        <h1 className="max-w-4xl font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.98] tracking-tighter sm:text-7xl md:text-8xl">
          One AI employee for your whole shop.
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/90 sm:text-xl">
          Meridian answers your customers, works your inbox, and posts your videos. You keep running the shop.
        </p>
        <p className="mt-16 flex items-center gap-3 text-sm text-ink/80">
          <svg width="16" height="22" viewBox="0 0 16 22" fill="none" stroke="currentColor" strokeWidth="2" className="motion-safe:animate-bounce">
            <path d="M8 2v16M2 12l6 6 6-6" />
          </svg>
          Scroll to watch it work
        </p>
      </section>

      <Scroller />

      <Details />

      <section className="mx-auto max-w-4xl px-5 py-24 sm:px-10 sm:py-32">
        <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight sm:text-6xl">
          You stay in charge.
        </h2>
        <ul className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-ink/90">
          <li>It asks you before it spends money, offers a discount, or says anything unusual.</li>
          <li>It never gives medical, legal or financial advice. Those questions go to you.</li>
          <li>You can see everything it sent and posted, and change how it sounds.</li>
        </ul>
        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/generate"
            className="rounded-full bg-ink px-7 py-3.5 font-semibold text-white transition hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            Get started
          </Link>
          <Link
            href="/widget"
            className="rounded-full px-7 py-3.5 font-semibold bg-white/70 ring-1 ring-ink/20 transition hover:ring-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            See the chat widget
          </Link>
        </div>
      </section>
    </div>
  );
}
