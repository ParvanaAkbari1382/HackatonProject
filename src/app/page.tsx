import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Compass,
  GraduationCap,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getCurrentUser, roleHome } from "@/lib/auth";

const pathways = [
  {
    icon: GraduationCap,
    title: "Find your people",
    description: "Meet students who share your interests, make real connections, and build things together.",
    href: "/students",
    label: "Explore the community",
    tint: "bg-[#e9efff] text-[#315dc8]",
  },
  {
    icon: Compass,
    title: "Learn from experience",
    description: "Get practical advice from mentors who know the path and want to help you grow.",
    href: "/mentors",
    label: "Meet the mentors",
    tint: "bg-[#e8f4ef] text-[#28745f]",
  },
  {
    icon: Users,
    title: "Make progress together",
    description: "Join a group, share ideas, and turn what you’re curious about into what you can do.",
    href: "/groups",
    label: "Browse student groups",
    tint: "bg-[#fff1e5] text-[#b15d2e]",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect(roleHome(user.role));

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fd] text-[#17243b]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#142544] text-white"><Sparkles size={20} /></span>
          Mentorship <span className="text-[#315dc8]">Bridge</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex" aria-label="Public navigation">
          <Link className="transition hover:text-[#315dc8]" href="/mentors">Mentors</Link>
          <Link className="transition hover:text-[#315dc8]" href="/students">Students</Link>
          <Link className="transition hover:text-[#315dc8]" href="/groups">Groups</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#17243b] sm:inline-flex">Sign in</Link>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244ba9]">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 md:px-8 md:pb-28 md:pt-16 lg:grid-cols-[1.05fr_.95fr]">
        <div className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-[#dbe6ff]/50 blur-3xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#dbe4fa] bg-white px-3.5 py-2 text-xs font-semibold tracking-wide text-[#315dc8] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#55a477]" />
            A community for your next chapter
          </div>
          <h1 className="mt-7 max-w-2xl text-5xl font-semibold leading-[1.06] tracking-[-0.045em] text-[#142544] sm:text-6xl lg:text-[4.25rem]">
            Your next step is closer <span className="font-serif italic text-[#315dc8]">together.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Find mentors who get it, students who get you, and a community that helps turn ambition into action.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#315dc8] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#244ba9]">
              Join the community <ArrowRight size={17} />
            </Link>
            <Link href="/mentors" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-[#b8c8ed] hover:text-[#315dc8]">
              Explore mentors <Compass size={17} />
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#315dc8]" /> A welcoming, student-first community</span>
            <span className="inline-flex items-center gap-2"><Star size={16} className="fill-amber-400 text-amber-400" /> Free and paid options</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[540px] lg:ml-auto">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#f7e9d8] blur-2xl" />
          <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#dce7ff] blur-2xl" />
          <div className="relative rounded-[2rem] border border-white bg-[#142544] p-4 shadow-[0_35px_80px_-28px_rgba(20,37,68,0.5)] sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 px-2 pb-4">
              <div><p className="text-xs font-medium text-blue-200">YOUR COMMUNITY</p><p className="mt-1 text-lg font-semibold text-white">Good things grow here</p></div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-blue-100"><Sparkles size={19} /></span>
            </div>
            <div className="mt-5 grid gap-3">
              <article className="flex items-center gap-4 rounded-2xl bg-white p-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e6edfb] text-[#315dc8]"><Compass size={21} /></span>
                <div className="min-w-0 flex-1"><p className="font-semibold text-[#17243b]">Experienced mentors</p><p className="mt-0.5 truncate text-sm text-slate-500">Practical insight for your next step</p></div>
                <Star size={18} className="text-[#315dc8]" />
              </article>
              <article className="rounded-2xl bg-[#e8eefb] p-4">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#315dc8]"><Users size={15} /> PEER COMMUNITY</span>
                <p className="mt-2 font-semibold text-[#17243b]">Make progress together</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">Share ideas, learn alongside peers, and build something real.</p>
              </article>
              <article className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f4ef] text-[#28745f]"><CalendarDays size={18} /></span>
                <div className="flex-1"><p className="text-sm font-semibold text-[#17243b]">Mentor sessions</p><p className="mt-0.5 text-xs text-slate-500">Free and paid options to fit your goals.</p></div>
                <MessageCircle size={18} className="text-[#315dc8]" />
              </article>
            </div>
            <div className="mt-5 flex items-center justify-between px-1 text-xs text-blue-100/70"><span>Connect with intention</span><span>Grow at your pace</span></div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-3 md:px-8">
          {[["1:1", "Personal mentor connections"], ["Together", "Peer groups and friendships"], ["Your pace", "Sessions that fit your goals"]].map(([value, label]) => (
            <div key={label} className="flex items-center gap-4 sm:justify-center"><span className="text-2xl font-semibold tracking-tight text-[#142544]">{value}</span><span className="max-w-36 text-sm leading-5 text-slate-500">{label}</span></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315dc8]">A stronger way forward</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#142544] sm:text-4xl">More than advice. A place to belong.</h2>
          <p className="mt-4 leading-7 text-slate-600">Build the skills, relationships, and confidence that make the next opportunity feel possible.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {pathways.map(({ icon: Icon, title, description, href, label, tint }) => (
            <article key={title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_35px_-28px_rgba(15,35,75,.3)] transition hover:-translate-y-1 hover:border-[#cbd8f3] hover:shadow-lg">
              <span className={`grid h-12 w-12 place-items-center rounded-xl ${tint}`}><Icon size={22} /></span>
              <h3 className="mt-5 text-lg font-semibold text-[#17243b]">{title}</h3>
              <p className="mt-2 min-h-14 text-sm leading-6 text-slate-500">{description}</p>
              <Link href={href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#315dc8]">{label}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-5 mb-16 overflow-hidden rounded-[2rem] bg-[#142544] px-6 py-12 text-white sm:px-10 md:mx-auto md:max-w-7xl md:px-14 md:py-16">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">The bridge starts here</p><h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">You don’t have to figure it out alone.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-blue-100/75">Come with a question, a goal, or just a little curiosity. There’s a place for you here.</p></div>
          <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#142544] transition hover:bg-blue-50">Create your free account <ArrowRight size={16} /></Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-[#17243b]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#142544] text-white"><BookOpen size={15} /></span>Mentorship Bridge</Link>
          <p>Find your people. Build what’s next.</p>
          <div className="flex gap-5"><Link href="/mentors" className="hover:text-[#315dc8]">Mentors</Link><Link href="/students" className="hover:text-[#315dc8]">Students</Link><Link href="/groups" className="hover:text-[#315dc8]">Groups</Link></div>
        </div>
      </footer>
    </main>
  );
}
