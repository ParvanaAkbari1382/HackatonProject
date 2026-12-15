"use client";

import { useEffect } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#f4f7fb] px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-50 text-amber-700"><AlertCircle size={22} /></span>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">We couldn’t complete that request</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Your data was not confirmed as saved. Please try again; if the issue continues, refresh and check your connection.</p>
        <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#244ba9]"><RotateCcw size={15} /> Try again</button>
      </section>
    </main>
  );
}
