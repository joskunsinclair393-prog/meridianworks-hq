import ChatWidget from "@/components/ChatWidget";

export const metadata = { title: "Chat widget preview – Meridian" };

export default function WidgetPreview() {
  return (
    <main className="ui-dark min-h-screen bg-night text-ink">
      <nav className="flex items-center justify-between border-b border-ink/10 bg-panel px-6 py-4">
        <span className="font-[family-name:var(--font-display)] text-xl font-semibold">
          Bright Smile Dental
        </span>
        <span className="hidden gap-6 text-sm sm:flex">
          <span>Services</span>
          <span>New patients</span>
          <span>Insurance</span>
          <span>Contact</span>
        </span>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
        <h1 className="max-w-xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight sm:text-5xl">
          Gentle dental care in East Austin
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/70">
          Two chairs, unhurried visits, and a team that remembers your name.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {["Cleanings and exams", "Whitening", "Crowns and fillings"].map((s) => (
            <div key={s} className="h-32 rounded-xl bg-panel p-5 font-medium ring-1 ring-ink/10">
              {s}
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-ink/50">
          This is a mock clinic website. The chat window is the Meridian widget a clinic adds with one line of code.
        </p>
      </section>

      <ChatWidget clinic="Bright Smile Dental" />
    </main>
  );
}
