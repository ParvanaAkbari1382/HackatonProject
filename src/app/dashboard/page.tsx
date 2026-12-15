import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Bell, CalendarDays, Check, Sparkles, Star, Users } from "lucide-react";
import { joinGroupAction, registerEventAction, requestMentorshipAction } from "@/app/actions/mentorship";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

const colors: Record<string, string> = {
  mint: "bg-[#e6edfb] text-[#31569c]",
  lilac: "bg-[#eee6f6] text-[#71518c]",
  peach: "bg-[#fae8dd] text-[#995d3d]",
  sky: "bg-[#e2eff8] text-[#416e8b]",
  yellow: "bg-[#f7efd9] text-[#8a7136]",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(roleHome(user.role));

  const now = new Date();
  const [mentorProfiles, requests, studyGroups, groupMemberships, events, eventRegistrations, upcomingBookings, upcomingBookingCount, completedBookingCount] = await Promise.all([
    prisma.mentorProfile.findMany({
      include: { user: { select: { id: true, name: true } } },
      orderBy: [{ rating: "desc" }, { sessionsCompleted: "desc" }],
      take: 4,
    }),
    prisma.mentorshipRequest.findMany({
      where: { learnerId: user.id },
      select: { mentorId: true, status: true },
    }),
    prisma.group.findMany({
      include: { _count: { select: { members: true } } },
      orderBy: { name: "asc" },
      take: 6,
    }),
    prisma.groupMembership.findMany({ where: { userId: user.id }, select: { groupId: true } }),
    prisma.mentorEvent.findMany({
      where: { startsAt: { gte: now } },
      include: { _count: { select: { registrations: true } } },
      orderBy: { startsAt: "asc" },
      take: 3,
    }),
    prisma.eventRegistration.findMany({ where: { userId: user.id }, select: { eventId: true } }),
    prisma.booking.findMany({
      where: {
        studentId: user.id,
        status: { in: ["PENDING", "ACCEPTED"] },
        session: { startsAt: { gte: now } },
      },
      include: {
        session: {
          include: {
            mentor: { select: { name: true, mentorProfile: { select: { company: true } } } },
          },
        },
      },
      orderBy: { session: { startsAt: "asc" } },
      take: 3,
    }),
    prisma.booking.count({
      where: {
        studentId: user.id,
        status: { in: ["PENDING", "ACCEPTED"] },
        session: { startsAt: { gte: now } },
      },
    }),
    prisma.booking.count({ where: { studentId: user.id, status: "COMPLETED" } }),
  ]);
  const requestedMentorIds = new Set(requests.map((request) => request.mentorId));
  const connectedMentorCount = requests.filter((request) => request.status === "ACCEPTED").length;
  const joinedGroupIds = new Set(groupMemberships.map((membership) => membership.groupId));
  const registeredEventIds = new Set(eventRegistrations.map((registration) => registration.eventId));
  const firstName = user.name.split(" ")[0] || "there";
  const stats = [
    { label: "Mentor connections", value: connectedMentorCount, note: "Accepted mentors", icon: Users, tone: "bg-[#e8eefb] text-[#4666ac]" },
    { label: "Upcoming sessions", value: upcomingBookingCount, note: "Requested or confirmed", icon: CalendarDays, tone: "bg-[#e9e9f8] text-[#6965a3]" },
    { label: "Study groups", value: groupMemberships.length, note: "Communities joined", icon: Users, tone: "bg-[#f8eee0] text-[#ae8142]" },
    { label: "Completed sessions", value: completedBookingCount, note: "Milestones reached", icon: Star, tone: "bg-[#f7e9e3] text-[#b56b4b]" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7fb] lg:flex">
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 hidden h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:flex md:px-8 xl:px-10">
          <div className="hidden items-center gap-2 text-sm text-slate-400 sm:flex"><span>Workspace</span><span>/</span><span className="font-medium text-slate-700">Overview</span></div>
          <Link href="/notifications" aria-label="Notifications" className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"><Bell size={18} /></Link>
        </header>

        <div className="mx-auto max-w-[1440px] px-5 py-7 md:px-8 md:py-9 xl:px-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-slate-400">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
              <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-slate-900 md:text-[30px]">Good morning, {firstName} <span aria-hidden="true">✦</span></h1>
              <p className="mt-1 text-sm text-slate-500">Here’s a little inspiration for your next step.</p>
            </div>
            <Link href="/mentors" className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#315dc8] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244ba9] md:self-auto"><Sparkles size={15} /> Find my mentor</Link>
          </div>

          <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(27,39,51,0.025)]">
                <div className="flex items-center justify-between"><p className="text-xs font-medium text-slate-500">{stat.label}</p><span className={`grid h-8 w-8 place-items-center rounded-lg ${stat.tone}`}><stat.icon size={16} /></span></div>
                <div className="mt-3 flex items-end justify-between"><p className="text-[25px] font-semibold tracking-tight text-slate-900">{stat.value}</p><p className="mb-1 text-[10px] font-medium text-[#4d70b7]">{stat.note}</p></div>
              </article>
            ))}
          </section>

          <section className="mt-7 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <article id="sessions" className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              <div className="flex items-start justify-between px-5 pt-5">
                <div><h2 className="text-base font-semibold text-slate-900">Your next sessions</h2><p className="mt-1 text-xs text-slate-400">Your requested and confirmed mentor bookings.</p></div>
                <Link href="/bookings" className="text-xs font-semibold text-[#315dc8]">All bookings</Link>
              </div>
              <div className="mt-3 divide-y divide-slate-100 px-5 pb-3">
                {upcomingBookings.map((booking) => <article key={booking.id} className="flex items-center gap-3 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e8eefb] text-[#315dc8]"><CalendarDays size={17} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{booking.session.title}</p><p className="mt-1 text-xs text-slate-500">{booking.session.mentor.name} · {booking.session.mentor.mentorProfile?.company || "Mentor"}</p><p className="mt-1 text-xs text-slate-400">{booking.session.startsAt.toLocaleString()}</p></div>
                  <span className="rounded-full bg-[#edf2fb] px-2.5 py-1 text-[10px] font-semibold text-[#4d70b7]">{booking.status}</span>
                </article>)}
                {upcomingBookings.length === 0 && <div className="py-8 text-center"><p className="text-sm text-slate-500">No upcoming sessions yet.</p><Link href="/mentors" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#315dc8]">Explore mentors <ArrowRight size={14} /></Link></div>}
                {upcomingBookingCount > upcomingBookings.length && <p className="pb-2 text-center text-xs text-slate-400">Showing the next {upcomingBookings.length} of {upcomingBookingCount} sessions.</p>}
              </div>
            </article>

            <article id="goals" className="rounded-xl border border-slate-200/80 bg-white p-5">
              <h2 className="text-base font-semibold text-slate-900">Your community progress</h2>
              <p className="mt-1 text-xs text-slate-400">A snapshot based on your activity.</p>
              <div className="mt-5 space-y-4">
                {[["Mentor connections", connectedMentorCount], ["Completed sessions", completedBookingCount], ["Groups joined", groupMemberships.length], ["Events registered", eventRegistrations.length]].map(([label, count]) => <div key={label} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0"><span className="text-sm text-slate-600">{label}</span><span className="rounded-full bg-[#edf2fb] px-3 py-1 text-xs font-semibold text-[#4d70b7]">{count}</span></div>)}
              </div>
            </article>
          </section>

          <section id="mentors" className="mt-8">
            <div className="mb-4 flex items-end justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4c72c5]">Picked for you</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Mentors who get where you’re going</h2></div>
              <Link href="/mentors" className="hidden items-center gap-1 text-xs font-semibold text-[#4d70b7] sm:flex">Browse all <ArrowRight size={14} /></Link>
            </div>
            {mentorProfiles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No mentors yet. Run <code>npm run db:seed</code> to load the demo mentors.</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                {mentorProfiles.map((mentor) => {
                  const nameParts = mentor.user.name.split(" ");
                  const initials = nameParts.map((part) => part[0]).slice(0, 2).join("").toUpperCase();
                  const requested = requestedMentorIds.has(mentor.userId);
                  return (
                    <article key={mentor.userId} className="group rounded-xl border border-slate-200/80 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#cbd7ef] hover:shadow-[0_8px_24px_rgba(27,39,51,0.07)]">
                      <div className="flex items-start justify-between">
                        <div className={`grid h-12 w-12 place-items-center rounded-xl text-sm font-bold ${colors[mentor.accent] ?? colors.mint}`}>{initials}</div>
                        <Link href={`/mentors/${mentor.userId}`} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[#315dc8] transition hover:bg-[#edf2fb]">View profile <ArrowRight size={13} /></Link>
                      </div>
                      <div className="mt-3 flex items-center gap-1 text-[10px] text-slate-400"><Star size={12} className="fill-[#e8b85d] text-[#e8b85d]" /><span className="font-semibold text-slate-700">{mentor.rating.toFixed(1)}</span><span>({mentor.sessionsCompleted} sessions)</span><span className="mx-1">·</span><span>{mentor.location}</span></div>
                      <h3 className="mt-2 text-sm font-semibold text-slate-900"><Link href={`/mentors/${mentor.userId}`} className="hover:text-[#315dc8]">{mentor.user.name}</Link></h3>
                      <p className="mt-1 min-h-8 text-xs leading-4 text-slate-500">{mentor.headline} at {mentor.company}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">{mentor.expertise.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-[#f1f4f9] px-2 py-1 text-[9px] font-medium text-slate-600">{tag}</span>)}</div>
                      <form action={requestMentorshipAction} className="mt-4">
                        <input type="hidden" name="mentorId" value={mentor.userId} />
                        <FormSubmitButton pendingText="Sending…" disabled={requested} className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${requested ? "bg-[#edf2fb] text-[#4d70b7]" : "bg-[#315dc8] text-white hover:bg-[#244ba9]"}`}>{requested ? <><Check size={14} /> Request sent</> : <>Connect <ArrowRight size={14} /></>}</FormSubmitButton>
                      </form>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section id="community" className="mt-9">
            <div className="mb-4 flex items-end justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4c72c5]">Find your people</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Interest groups, built around you</h2><p className="mt-1 text-sm text-slate-500">Make friends, learn together, and build something real.</p></div>
            </div>
            {studyGroups.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No groups are available yet. Check back soon.</p> : <div className="grid gap-4 md:grid-cols-3">
              {studyGroups.map((group, index) => {
                const joined = joinedGroupIds.has(group.id);
                return (
                  <article key={group.id} className="rounded-xl border border-slate-200/80 bg-white p-5">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${[colors.mint, colors.lilac, colors.peach][index % 3]}`}><Users size={18} /></span>
                    <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-[#4d70b7]">{group.interest}</p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">{group.name}</h3>
                    <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">{group.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-400">{group._count.members} students · hosted by {group.mentor}</span>
                      <form action={joinGroupAction}><input type="hidden" name="groupId" value={group.id} /><FormSubmitButton pendingText="Joining…" disabled={joined} className={`rounded-lg px-3 py-2 text-xs font-semibold ${joined ? "bg-[#edf2fb] text-[#4d70b7]" : "bg-[#315dc8] text-white hover:bg-[#244ba9]"}`}>{joined ? "Joined" : "Join group"}</FormSubmitButton></form>
                    </div>
                  </article>
                );
              })}
            </div>}
          </section>

          <section id="events" className="mt-9">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4c72c5]">Learn from the real world</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Workshops, seminars & group coaching</h2>
              <p className="mt-1 text-sm text-slate-500">Learn directly from people doing the work. Join for free or book a paid small-group session.</p>
            </div>
            {events.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No upcoming workshops or sessions are scheduled yet.</p> : <div className="grid gap-4 md:grid-cols-3">
              {events.map((event) => {
                const registered = registeredEventIds.has(event.id);
                const full = event._count.registrations >= event.seats;
                return (
                  <article key={event.id} className="rounded-xl border border-slate-200/80 bg-white p-5">
                    <div className="flex items-center justify-between"><span className="rounded-full bg-[#edf2fb] px-2.5 py-1 text-[10px] font-semibold text-[#4d70b7]">{event.format}</span><span className={`text-xs font-semibold ${event.priceCents === 0 ? "text-[#4d70b7]" : "text-slate-700"}`}>{event.priceCents === 0 ? "Free" : `$${(event.priceCents / 100).toFixed(2)} · pending/offline`}</span></div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">{event.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">With {event.mentor} · {event.category}</p>
                    <p className="mt-3 min-h-10 text-xs leading-5 text-slate-500">{event.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-400">{event.startsAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {event.durationMins} min · {Math.max(0, event.seats - event._count.registrations)} spots</span>
                      <form action={registerEventAction}><input type="hidden" name="eventId" value={event.id} /><FormSubmitButton pendingText="Registering…" disabled={registered || full} className={`rounded-lg px-3 py-2 text-xs font-semibold ${registered ? "bg-[#edf2fb] text-[#4d70b7]" : full ? "bg-slate-100 text-slate-400" : "bg-[#315dc8] text-white hover:bg-[#244ba9]"}`}>{registered ? "Registered" : full ? "Full" : "Join session"}</FormSubmitButton></form>
                    </div>
                  </article>
                );
              })}
            </div>}
          </section>

          <section id="messages" className="mt-6 flex items-center gap-3 rounded-xl border border-[#dce6f8] bg-[#f5f8ff] px-4 py-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#315dc8]"><Sparkles size={18} /></span>
            <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-800">Keep building your network</p><p className="mt-0.5 text-xs text-slate-500">Explore people and communities that match your goals.</p></div>
            <Link href="/students" className="text-xs font-semibold text-[#315dc8]">Discover <ArrowRight size={13} className="inline" /></Link>
          </section>
          <footer className="py-8 text-center text-[10px] text-slate-400">Made with care for people who are going places.</footer>
        </div>
      </main>
    </div>
  );
}
