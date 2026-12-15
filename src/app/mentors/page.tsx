import Link from "next/link";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/public-header";

export default async function MentorsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getCurrentUser();
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const mentors = await prisma.mentorProfile.findMany({
    where: query ? { OR: [{ headline: { contains: query, mode: "insensitive" } }, { company: { contains: query, mode: "insensitive" } }, { expertise: { has: query } }] } : undefined,
    include: { user: { select: { id: true, name: true, mentorServices: { select: { id: true, title: true, priceCents: true }, take: 2 } } } },
    orderBy: [{ rating: "desc" }, { sessionsCompleted: "desc" }],
    take: 50,
  });

  return (
    <>
      {!user && <PublicHeader />}
      <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Link href={user ? roleHome(user.role) : "/"} className="text-sm font-semibold text-[#315dc8]">← {user ? "Dashboard" : "Home"}</Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#315dc8]">Guidance for your next step</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">Meet your mentors</h1>
      <p className="mt-2 text-sm text-slate-500">Explore people, workplaces, expertise, and coaching services.</p>
      <form className="mt-6 flex gap-2"><input name="q" defaultValue={query} placeholder="Search role, company, or expertise" className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#7094df]" /><button className="rounded-lg bg-[#315dc8] px-5 text-sm font-semibold text-white">Search</button></form>
      {!user && <p className="mt-4 text-sm text-slate-500">Ready to learn together? <Link href="/register" className="font-semibold text-[#315dc8]">Create your free account</Link> to request mentorship and book sessions.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mentors.map((mentor) => <article key={mentor.userId} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold text-[#4d70b7]">{mentor.company} · {mentor.location}</p><Link href={`/mentors/${mentor.userId}`} className="mt-2 block text-lg font-semibold text-slate-900 hover:text-[#315dc8]">{mentor.user.name}</Link><p className="mt-1 text-sm text-slate-600">{mentor.headline}</p><p className="mt-2 line-clamp-3 text-sm leading-5 text-slate-500">{mentor.bio}</p><div className="mt-3 flex flex-wrap gap-1.5">{mentor.expertise.slice(0, 4).map((tag) => <span key={tag} className="rounded-full bg-[#f1f4f9] px-2.5 py-1 text-xs text-slate-600">{tag}</span>)}</div><div className="mt-4 border-t border-slate-100 pt-3"><p className="text-xs font-semibold text-slate-700">Services</p>{mentor.user.mentorServices.length ? mentor.user.mentorServices.map((service) => <p key={service.id} className="mt-1 text-xs text-slate-500">{service.title} · {service.priceCents ? `$${(service.priceCents / 100).toFixed(2)} (pending/offline)` : "Free"}</p>) : <p className="mt-1 text-xs text-slate-400">1:1 mentorship</p>}<Link href={`/mentors/${mentor.userId}`} className="mt-3 inline-block text-xs font-semibold text-[#315dc8]">View profile & sessions →</Link></div></article>)}
      </div>
      {mentors.length === 0 && <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No mentors matched your search.</p>}
      </main>
    </>
  );
}
