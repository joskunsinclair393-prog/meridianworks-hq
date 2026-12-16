import Link from "next/link";
import Ghost from "@/components/Ghost";

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-night/70 px-5 py-4 backdrop-blur-md sm:px-8">
      <Link
        href="/"
        className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
      >
        <Ghost size={30} float={false} />
        Meridian
      </Link>
      <Link
        href="/generate"
        className="btn-glow rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
      >
        Get started
      </Link>
    </header>
  );
}
