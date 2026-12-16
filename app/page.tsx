"use client";

import { useState } from "react";
import ClinicProfileCard from "@/components/ClinicProfileCard";
import TaskList from "@/components/TaskList";
import { generateClinic } from "@/lib/generateClinic";
import type { ClinicResult } from "@/lib/types";

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ClinicResult | null>(null);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-20">
      <p className="text-sm font-semibold tracking-wide text-teal-600">MERIDIAN</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
        An AI employee for your clinic
      </h1>
      <p className="mt-3 text-slate-600">
        Describe your clinic. See what your AI front desk, admin and marketing teammate will take off your plate.
      </p>

      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) setResult(generateClinic(input));
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder="I run a 2-chair dental clinic in Austin"
          className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="mt-3 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:opacity-40"
        >
          Generate
        </button>
      </form>

      {result && (
        <div className="mt-10 space-y-8">
          <ClinicProfileCard profile={result.profile} />
          <TaskList groups={result.taskGroups} />
        </div>
      )}
    </main>
  );
}
