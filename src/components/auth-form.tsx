"use client";

import { useActionState, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { signInAction, signUpAction, type AuthState } from "@/app/actions/auth";

const initialState: AuthState = {};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [role, setRole] = useState<"STUDENT" | "MENTOR">("STUDENT");
  const action = mode === "signup" ? signUpAction : signInAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {mode === "signup" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Your name
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder="Alex Morgan" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            I’m joining as
            <select name="role" value={role} onChange={(event) => setRole(event.target.value === "MENTOR" ? "MENTOR" : "STUDENT")} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10">
              <option value="STUDENT">Student</option>
              <option value="MENTOR">Mentor</option>
            </select>
          </label>
          {role === "MENTOR" && (
            <>
              <label className="block text-sm font-medium text-slate-700">
                Professional headline
                <input name="headline" required maxLength={120} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder="Product Designer" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Company or organization
                <input name="company" required maxLength={120} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder="Your workplace" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Areas you can help with <span className="font-normal text-slate-400">(comma separated)</span>
                <input name="expertise" maxLength={300} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder="Design, interviews, career growth" />
              </label>
            </>
          )}
        </>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Email address
        <input name="email" type="email" autoComplete="email" required className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder="you@example.com" />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Password
        <input name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : undefined} maxLength={72} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#7094df] focus:ring-4 focus:ring-[#7094df]/10" placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"} />
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#315dc8] text-sm font-semibold text-white transition hover:bg-[#244ba9] disabled:cursor-not-allowed disabled:opacity-70">
        {pending ? <LoaderCircle className="animate-spin" size={17} /> : null}
        {mode === "signup" ? "Create account" : "Sign in"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
