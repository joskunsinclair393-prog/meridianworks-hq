import type { ClinicResult } from "@/lib/types";

export default function ClinicProfileCard({ profile }: { profile: ClinicResult["profile"] }) {
  return (
    <section className="rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Clinic profile</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-900">{profile.name}</h2>
      <p className="mt-1 text-slate-600">{profile.tagline}</p>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Type</dt><dd className="font-medium text-slate-900">{profile.typeLabel}</dd></div>
        <div><dt className="text-slate-500">Location</dt><dd className="font-medium text-slate-900">{profile.city}</dd></div>
        <div><dt className="text-slate-500">Size</dt><dd className="font-medium text-slate-900">{profile.size}</dd></div>
        <div><dt className="text-slate-500">Hours</dt><dd className="font-medium text-slate-900">{profile.hours}</dd></div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-2">
        {profile.services.map((s) => (
          <span key={s} className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-800">{s}</span>
        ))}
      </div>
    </section>
  );
}
