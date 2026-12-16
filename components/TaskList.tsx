import type { TaskGroup } from "@/lib/types";

export default function TaskList({ groups }: { groups: TaskGroup[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">What your AI employee will handle</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {groups.map((g) => (
          <div key={g.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-sky-700">{g.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {g.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-0.5 text-teal-500">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-sky-50 p-4 text-sm text-sky-900">
        Meridian handles business tasks only. It does not give medical advice or diagnose.
      </p>
    </section>
  );
}
