import Link from "next/link";

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 sm:px-8">
      <Link
        href="/"
        className="font-[family-name:var(--font-display)] text-xl font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
      >
        Meridian
      </Link>
      <Link
        href="/generate"
        className="rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-black/40 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
      >
        Get started
      </Link>
    </header>
  );
}
