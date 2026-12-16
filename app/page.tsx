import Link from "next/link";
import Nav from "@/components/landing/Nav";
import Scroller from "@/components/landing/Scroller";
import Details from "@/components/landing/Details";
import Upcoming from "@/components/landing/Upcoming";
import SiteBuilder from "@/components/landing/SiteBuilder";
import PuffSays from "@/components/landing/PuffSays";

export default function Home() {
  return (
    <div className="bg-night text-white">
      <Nav />

      <section className="relative mx-auto grid min-h-screen max-w-6xl content-center items-center gap-12 px-5 pb-20 pt-28 sm:px-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h1 className="max-w-4xl font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.98] tracking-tighter sm:text-7xl md:text-8xl">
            One AI employee for your whole shop.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">
            Meridian answers your customers, works your inbox, and posts your videos. You keep running the shop.
          </p>
        </div>
        <PuffSays mood="wave" size={120} side="above" className="lg:items-center" bubbleClassName="max-w-[17rem]">
          Hi! I&apos;m here to assist you. Scroll down and I&apos;ll show you how I help your shop.
        </PuffSays>
      </section>

      <Scroller />

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:px-10 sm:pt-32">
        <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          No website yet? I&apos;ll build one.
        </h2>
        <PuffSays mood="happy" size={64} className="mt-8" bubbleClassName="max-w-md">
          Here&apos;s how I&apos;d build a shop that resells used Apple gear. Keep scrolling.
        </PuffSays>
      </section>

      <SiteBuilder />

      <Details />

      <Upcoming />

      <section className="mx-auto max-w-4xl px-5 pb-28 pt-8 sm:px-10">
        <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          You stay in charge.
        </h2>
        <ul className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-white/80">
          <li>I ask you before I spend money, offer a discount, or say anything unusual.</li>
          <li>I never give medical, legal or financial advice. Those questions go to you.</li>
          <li>You can see everything I sent and posted, and change how I sound.</li>
        </ul>
        <PuffSays mood="happy" size={84} className="mt-14" bubbleClassName="max-w-xs">
          That&apos;s my day. Want me on your team? It takes two minutes to set me up.
        </PuffSays>
        <div className="mt-8 flex flex-wrap gap-4">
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
