import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser, roleHome } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(roleHome(user.role));
  const { mode } = await searchParams;
  const isSignUp = mode === "signup";

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#142544] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 -top-20 h-[480px] w-[480px] rounded-full border border-white/10" />
        <div className="absolute -right-16 top-6 h-[350px] w-[350px] rounded-full border border-white/10" />
        <Link href="/" className="relative z-10 flex items-center gap-3 text-lg font-bold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#cad9ff] text-[#142544]"><Sparkles size={20} /></span>
          bridge
        </Link>
        <div className="relative z-10 max-w-xl pb-16">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#c8d7fb]">A little guidance goes a long way</p>
          <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">Build the career you <span className="font-serif italic text-[#c8d7fb]">imagine.</span></h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-white/75">Meet people who have been there, learned the lessons, and are ready to help you get where you want to go.</p>
          <div className="mt-12 border-l-2 border-[#cad9ff] pl-4">
            <p className="text-sm font-semibold text-white">One community. Many ways to grow.</p>
            <p className="mt-1 text-sm text-white/65">Connect with students, peers, and experienced mentors.</p>
          </div>
        </div>
        <p className="relative z-10 text-xs text-white/50">© 2026 Mentorship Bridge. Built for your next chapter.</p>
      </section>

      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-12 lg:px-16 xl:px-24">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-16">
          <div className="mb-9 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e8eefb] text-[#315dc8]"><Sparkles size={21} /></span>
            <p className="mt-4 text-2xl font-bold tracking-tight">bridge</p>
          </div>
          <p className="mb-3 text-sm font-semibold text-[#4d70b7]">{isSignUp ? "YOUR NEXT CHAPTER STARTS HERE" : "WELCOME BACK"}</p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">{isSignUp ? "Create your account" : "Sign in to Bridge"}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{isSignUp ? "Join a community that's invested in your growth." : "Your people, your progress, all in one place."}</p>
          <AuthForm mode={isSignUp ? "signup" : "login"} />
          <p className="mt-7 text-center text-sm text-slate-500">
            {isSignUp ? "Already have an account?" : "New to Bridge?"}{" "}
            <Link href={isSignUp ? "/login" : "/login?mode=signup"} className="font-semibold text-[#315dc8] hover:underline">
              {isSignUp ? "Sign in" : "Create an account"} <ArrowRight className="inline" size={14} />
            </Link>
          </p>
          <div className="mt-10 rounded-xl border border-[#dce6f8] bg-[#f5f8ff] p-4 text-sm">
            <p className="font-semibold text-[#31559d]">Just exploring?</p>
            <p className="mt-1 text-slate-600">Student: <span className="font-medium">alex@bridge.demo</span> · <span className="font-medium">BridgeDemo2026!</span></p>
            <p className="mt-1 text-slate-600">Mentor: <span className="font-medium">maya@bridge.demo</span> · <span className="font-medium">BridgeDemo2026!</span></p>
            <p className="mt-1 text-slate-600">Admin: <span className="font-medium">admin@bridge.demo</span> · <span className="font-medium">BridgeAdminDemo2026!</span></p>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
      </section>
    </main>
  );
}
