import { notFound } from "next/navigation";
import Link from "next/link";
import { requestMentorshipAction } from "@/app/actions/mentorship";
import { bookMentorSessionAction } from "@/app/actions/sessions";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/public-header";
import { FormSubmitButton } from "@/components/form-submit-button";

export default async function MentorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const canBook = user?.role === "STUDENT";
  const { id } = await params;
  const mentor = await prisma.user.findFirst({
    where: { id, role: "MENTOR" },
    include: {
      mentorProfile: true,
      mentorServices: { orderBy: { createdAt: "asc" } },
      mentorSessions: { where: { isAvailable: true, startsAt: { gt: new Date() } }, include: { service: true, bookings: { where: { studentId: user?.id ?? "__public_visitor__" }, select: { status: true } } }, orderBy: { startsAt: "asc" }, take: 20 },
    },
  });
  if (!mentor || !mentor.mentorProfile) notFound();
  const request = canBook ? await prisma.mentorshipRequest.findUnique({ where: { learnerId_mentorId: { learnerId: user.id, mentorId: mentor.id } }, select: { status: true } }) : null;

  return (
    <>
      {!user && <PublicHeader />}
      <main className="mx-auto min-h-screen max-w-4xl px-5 py-10">
      <Link href="/mentors" className="text-sm font-semibold text-[#315dc8]">← Browse mentors</Link>
      <header className="mt-5 flex flex-wrap items-start justify-between gap-5 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-[#4d70b7]">{mentor.mentorProfile.company} · {mentor.mentorProfile.location}</p><h1 className="mt-2 text-3xl font-semibold text-slate-900">{mentor.name}</h1><p className="mt-2 text-lg text-slate-600">{mentor.mentorProfile.headline}</p><p className="mt-1 text-sm text-slate-400">{mentor.mentorProfile.yearsExperience} years experience · {mentor.mentorProfile.rating.toFixed(1)} ★</p></div>
        {canBook ? request?.status === "PENDING" || request?.status === "ACCEPTED" ? <span className="rounded-lg bg-[#edf2fb] px-4 py-2 text-sm font-semibold text-[#4d70b7]">{request.status === "PENDING" ? "Request pending" : "Mentorship connected"}</span> : <form action={requestMentorshipAction}><input type="hidden" name="mentorId" value={mentor.id} /><FormSubmitButton pendingText="Sending…" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white">Request mentorship</FormSubmitButton></form> : !user && <Link href="/register" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white">Sign up to connect</Link>}
      </header>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold text-slate-900">About</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{mentor.mentorProfile.bio}</p><div className="mt-4 flex flex-wrap gap-2">{mentor.mentorProfile.expertise.map((skill) => <span key={skill} className="rounded-full bg-[#f1f4f9] px-3 py-1 text-sm text-slate-600">{skill}</span>)}</div></section>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold text-slate-900">Skills</h2><div className="mt-3 flex flex-wrap gap-2">{mentor.mentorProfile.skills.map((skill) => <span key={skill} className="rounded-full bg-[#f1f4f9] px-3 py-1 text-sm text-slate-600">{skill}</span>)}{mentor.mentorProfile.skills.length === 0 && <span className="text-sm text-slate-400">No skills added</span>}</div></section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900">Coaching & services</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">{mentor.mentorServices.map((service) => <article key={service.id} className="rounded-lg bg-slate-50 p-4"><div className="flex justify-between gap-2"><h3 className="font-semibold text-slate-800">{service.title}</h3><span className="text-sm font-semibold text-[#4d70b7]">{service.priceCents ? `$${(service.priceCents / 100).toFixed(2)} · pending/offline` : "Free"}</span></div><p className="mt-1 text-xs uppercase text-slate-400">{service.serviceType.replaceAll("_", " ")}</p><p className="mt-2 text-sm text-slate-500">{service.description}</p><p className="mt-2 text-xs text-slate-400">{service.durationMins} minutes · {service.capacity} seats · {service.delivery === "ONLINE" ? "Online" : `In person · ${service.location}`}</p></article>)}</div>
        <h3 className="mt-7 font-semibold text-slate-900">Available sessions</h3>
        <div className="mt-3 divide-y divide-slate-100">{mentor.mentorSessions.map((session) => <div key={session.id} className="flex flex-wrap items-start gap-3 py-4"><div className="min-w-0 flex-1"><p className="font-medium text-slate-800">{session.title}</p><p className="mt-1 text-sm text-slate-500">{session.startsAt.toLocaleString()} · {session.durationMins} min · {Math.max(0, session.capacity - session.reservedCount)} spots · {session.priceCents ? `$${(session.priceCents / 100).toFixed(2)} (payment pending/offline)` : "Free"}</p><p className="mt-1 text-xs text-slate-400">{session.service?.delivery === "IN_PERSON" ? `In person · ${session.service.location}` : "Online"}</p></div>{session.bookings[0] ? <span className="rounded-lg bg-[#edf2fb] px-3 py-2 text-xs font-semibold text-[#4d70b7]">{session.bookings[0].status}</span> : canBook ? <form action={bookMentorSessionAction} className="w-full space-y-2 sm:w-auto"><input type="hidden" name="sessionId" value={session.id} /><input type="hidden" name="deliveryPreference" value={session.service?.delivery ?? "ONLINE"} /><label className="block text-xs font-medium text-slate-600">Tell {mentor.name.split(" ")[0]} about your learning goals<textarea name="requestMessage" required minLength={10} maxLength={1000} rows={2} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm sm:w-72" placeholder="What are you hoping to learn?" /></label><FormSubmitButton pendingText="Requesting…" className="rounded-lg bg-[#315dc8] px-4 py-2 text-xs font-semibold text-white">Request booking</FormSubmitButton></form> : !user && <Link href="/register" className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#315dc8]">Sign in to book</Link>}</div>)}{mentor.mentorSessions.length === 0 && <p className="py-4 text-sm text-slate-500">No sessions are currently available. You can still request mentorship.</p>}</div>
      </section>
      </main>
    </>
  );
}
