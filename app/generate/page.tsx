"use client";

import { useState } from "react";
import Link from "next/link";
import ClinicProfileCard from "@/components/ClinicProfileCard";
import TaskList from "@/components/TaskList";
import { generateClinic } from "@/lib/generateClinic";
import type { ClinicResult } from "@/lib/types";

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ClinicResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    const description = input.trim();
    if (!description) return;
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) throw new Error("api failed");
      setResult((await res.json()) as ClinicResult);
    } catch {
      // No key yet, offline, or API trouble: fall back to the built-in mock.
      setResult(generateClinic(description));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-20">
      <Link href="/" className="mb-6 inline-block text-sm text-teal-700 underline">Back to home</Link>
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
          handleGenerate();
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
          disabled={!input.trim() || loading}
          className="mt-3 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:opacity-40"
        >
          {loading ? "Generating…" : "Generate"}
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
