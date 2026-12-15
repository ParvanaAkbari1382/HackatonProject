import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-[#142544]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#142544] text-white"><Sparkles size={18} /></span>
          Mentorship <span className="text-[#315dc8]">Bridge</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 sm:flex" aria-label="Public navigation">
          <Link href="/mentors" className="transition hover:text-[#315dc8]">Mentors</Link>
          <Link href="/students" className="transition hover:text-[#315dc8]">Students</Link>
          <Link href="/groups" className="transition hover:text-[#315dc8]">Groups</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden text-sm font-semibold text-slate-600 hover:text-[#142544] sm:inline">Sign in</Link>
          <Link href="/register" className="inline-flex items-center gap-1.5 rounded-lg bg-[#315dc8] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#244ba9] sm:text-sm">Join <ArrowRight size={14} /></Link>
        </div>
      </div>
    </header>
  );
}
