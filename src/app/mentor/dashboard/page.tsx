import { redirect } from "next/navigation";
import Link from "next/link";
import { Check, Clock3, Sparkles, Bell } from "lucide-react";
import { updateMentorshipRequestAction } from "@/app/actions/mentorship";
import { completeSessionBookingAction, updateSessionBookingAction } from "@/app/actions/sessions";
import { addMentorAvailabilityAction, cancelMentorSessionAction, createMentorServiceAction, saveMentorProfileAction, updateMentorSessionAction } from "@/app/actions/mentor";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function MentorDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "MENTOR") redirect(roleHome(user.role));

  const [profile, requests, bookings, services, sessions, students, notifications] = await Promise.all([
    prisma.mentorProfile.findUnique({ where: { userId: user.id } }),
    prisma.mentorshipRequest.findMany({
      where: { mentorId: user.id },
      include: { learner: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      where: { status: "PENDING", session: { mentorId: user.id } },
      include: { student: { select: { name: true, email: true } }, session: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.mentorshipService.findMany({
      where: { mentorId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.availability.findMany({
      where: { mentorId: user.id },
      include: { bookings: { include: { student: { select: { name: true } } }, orderBy: { createdAt: "desc" } }, service: true },
      orderBy: { startsAt: "asc" },
    }),
    prisma.mentorshipRequest.findMany({
      where: { mentorId: user.id, status: "ACCEPTED" },
      include: { learner: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
  ]);
  const pending = requests.filter((request) => request.status === "PENDING").length;

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:px-10">
        <a href="/mentor/dashboard" className="flex items-center gap-2 font-bold text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e8eefb] text-[#315dc8]"><Sparkles size={18} /></span>bridge <span className="text-sm font-medium text-slate-400">/ Mentor space</span></a>
      <div className="flex items-center gap-4"><Link href="/notifications" className="flex items-center gap-2 text-sm font-medium text-slate-600"><Bell size={16} /> Notifications {notifications > 0 && <span className="rounded-full bg-[#edf2fb] px-2 py-0.5 text-xs text-[#4d70b7]">{notifications}</span>}</Link></div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
        <p className="text-sm font-semibold text-[#4d70b7]">MENTOR DASHBOARD</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-2 text-slate-500">Share your experience and help students take their next step.</p>
        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">New requests</p><p className="mt-2 text-3xl font-semibold text-slate-900">{pending}</p></article>
          <article className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Your expertise</p><p className="mt-2 text-sm font-semibold text-slate-900">{profile?.expertise.join(", ") || "Add expertise to your profile"}</p></article>
          <article className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Workplace</p><p className="mt-2 text-sm font-semibold text-slate-900">{profile?.company ?? "Not set"}</p></article>
        </section>
        <section id="profile" className="mt-6 scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Professional profile</h2>
          <p className="mt-1 text-sm text-slate-500">Share your experience, skills, and background with students.</p>
          <form action={saveMentorProfileAction} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Professional headline<input name="headline" required maxLength={120} defaultValue={profile?.headline} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Product Designer" /></label>
            <label className="text-sm font-medium text-slate-700">Company<input name="company" required maxLength={120} defaultValue={profile?.company} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Company or organization" /></label>
            <label className="text-sm font-medium text-slate-700">Location<input name="location" required maxLength={120} defaultValue={profile?.location} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="City or remote" /></label>
            <label className="text-sm font-medium text-slate-700">Years of experience<input name="yearsExperience" type="number" min={0} max={70} required defaultValue={profile?.yearsExperience ?? 0} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
            <label className="text-sm font-medium text-slate-700">Expertise <span className="font-normal text-slate-400">(comma separated)</span><input name="expertise" required defaultValue={profile?.expertise.join(", ")} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Leadership, product strategy" /></label>
            <label className="text-sm font-medium text-slate-700">Skills <span className="font-normal text-slate-400">(comma separated)</span><input name="skills" defaultValue={profile?.skills.join(", ")} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Coaching, Figma, hiring" /></label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">Biography<textarea name="bio" required minLength={10} maxLength={2000} rows={4} defaultValue={profile?.bio} className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 font-normal" placeholder="Tell students about your background and how you can help..." /></label>
            <FormSubmitButton pendingText="Saving profile…" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white md:col-span-2">Save professional profile</FormSubmitButton>
          </form>
        </section>
        <section id="services" className="mt-6 scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Create a mentoring service</h2>
          <p className="mt-1 text-sm text-slate-500">Each service includes its next available date and time. Set the price to zero for a free offer; paid sessions are pending/offline and no payment is collected.</p>
          <form action={createMentorServiceAction} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Service type<select name="serviceType" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-normal"><option value="FREE_ONE_TO_ONE">Free one-to-one coaching</option><option value="PAID_ONE_TO_ONE">Paid one-to-one coaching</option><option value="MONTHLY_MENTORING">Monthly mentoring</option><option value="GROUP_MENTORING">Group mentoring</option><option value="SEMINAR">Seminar</option><option value="WORKSHOP">Workshop</option></select></label>
            <label className="text-sm font-medium text-slate-700">Title<input name="title" required minLength={3} maxLength={120} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Portfolio coaching" /></label>
            <label className="text-sm font-medium text-slate-700">Price (USD; 0 = free)<input name="price" type="number" required min={0} max={100000} step="0.01" defaultValue="0" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
            <label className="text-sm font-medium text-slate-700">Duration (minutes)<input name="durationMins" type="number" required min={15} max={480} step={15} defaultValue={45} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
            <label className="text-sm font-medium text-slate-700">Session capacity<input name="capacity" type="number" required min={1} max={1000} defaultValue={1} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /><span className="text-xs font-normal text-slate-400">Use 1 for 1:1, 2+ for group sessions</span></label>
            <label className="text-sm font-medium text-slate-700">Delivery<select name="delivery" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-normal"><option value="ONLINE">Online</option><option value="IN_PERSON">In person</option></select></label>
            <label className="text-sm font-medium text-slate-700">In-person location<input name="location" maxLength={200} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" placeholder="Required for in-person services" /></label>
            <label className="text-sm font-medium text-slate-700">Available date and time<input name="startsAt" type="datetime-local" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">Description<textarea name="description" required minLength={10} maxLength={1000} rows={3} className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 font-normal" placeholder="What can students expect from this service?" /></label>
            <FormSubmitButton pendingText="Creating service…" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white md:col-span-2">Create service & availability</FormSubmitButton>
          </form>
          <div className="mt-6 grid gap-3 md:grid-cols-2">{services.map((service) => <article key={service.id} className="rounded-lg bg-slate-50 p-4"><div className="flex justify-between gap-2"><h3 className="font-semibold text-slate-800">{service.title}</h3><span className="text-sm font-semibold text-[#4d70b7]">{service.priceCents ? `$${(service.priceCents / 100).toFixed(2)}` : "Free"}</span></div><p className="mt-1 text-xs text-slate-500">{service.serviceType.replaceAll("_", " ")} · {service.durationMins} min · {service.delivery === "ONLINE" ? "Online" : service.location}</p><p className="mt-2 text-sm text-slate-500">{service.description}</p></article>)}</div>
        </section>
        <section id="availability" className="mt-6 scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Manage your sessions</h2>
          {services.length > 0 && <form action={addMentorAvailabilityAction} className="mt-4 flex flex-wrap gap-3"><select name="serviceId" required className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm">{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select><input name="startsAt" type="datetime-local" required className="h-10 rounded-lg border border-slate-200 px-3 text-sm" /><FormSubmitButton pendingText="Adding…" className="rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Add availability</FormSubmitButton></form>}
          <div className="mt-4 divide-y divide-slate-100">{sessions.map((session) => {
            const latestBooking = session.bookings[0];
            return <article key={session.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center"><div className="min-w-0 flex-1"><p className="font-semibold text-slate-800">{session.title}</p><p className="mt-1 text-sm text-slate-500">{session.startsAt.toLocaleString()} · {session.durationMins} min · {session.priceCents ? `$${(session.priceCents / 100).toFixed(2)} (payment pending/offline)` : "Free"}</p><p className="mt-1 text-xs text-slate-400">{session.service?.delivery === "IN_PERSON" ? `In person · ${session.service.location}` : "Online"}{latestBooking ? ` · ${latestBooking.status}${latestBooking.student ? ` · ${latestBooking.student.name}` : ""}` : session.isAvailable ? " · Available" : " · Cancelled"}</p></div>{session.isAvailable && <div className="flex flex-wrap gap-2"><form action={updateMentorSessionAction} className="flex gap-2"><input type="hidden" name="sessionId" value={session.id} /><input type="datetime-local" name="startsAt" required defaultValue={session.startsAt.toISOString().slice(0, 16)} className="h-9 rounded-lg border border-slate-200 px-2 text-xs" /><FormSubmitButton pendingText="Saving…" className="rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700">Reschedule</FormSubmitButton></form><form action={cancelMentorSessionAction}><input type="hidden" name="sessionId" value={session.id} /><FormSubmitButton pendingText="Cancelling…" className="h-9 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-50">Cancel slot</FormSubmitButton></form></div>}{latestBooking?.status === "ACCEPTED" && session.startsAt < new Date() && <form action={completeSessionBookingAction}><input type="hidden" name="bookingId" value={latestBooking.id} /><FormSubmitButton pendingText="Updating…" className="rounded-lg border border-[#315dc8] px-3 py-2 text-xs font-semibold text-[#315dc8]">Mark completed</FormSubmitButton></form>}</article>;
          })}{sessions.length === 0 && <p className="py-4 text-sm text-slate-500">Create a service above to publish your first session.</p>}</div>
        </section>
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Student mentorship requests</h2>
          <p className="mt-1 text-sm text-slate-500">Review requests and choose which students you can support.</p>
          {requests.length === 0 ? (
            <p className="mt-6 rounded-lg bg-slate-50 p-5 text-sm text-slate-500">No requests yet. Students can discover your profile on their dashboard.</p>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {requests.map((request) => (
                <article key={request.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e8eefb] text-sm font-semibold text-[#4666ac]">{request.learner.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
                  <div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{request.learner.name}</p><p className="text-sm text-slate-500">{request.learner.email}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock3 size={12} /> {request.createdAt.toLocaleDateString()}</p></div>
                  {request.status === "PENDING" ? (
                    <div className="flex gap-2">
                      <form action={updateMentorshipRequestAction}><input type="hidden" name="requestId" value={request.id} /><input type="hidden" name="status" value="ACCEPTED" /><FormSubmitButton pendingText="Accepting…" className="flex items-center gap-1 rounded-lg bg-[#315dc8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#244ba9]"><Check size={14} /> Accept</FormSubmitButton></form>
                      <form action={updateMentorshipRequestAction}><input type="hidden" name="requestId" value={request.id} /><input type="hidden" name="status" value="DECLINED" /><FormSubmitButton pendingText="Declining…" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Decline</FormSubmitButton></form>
                    </div>
                  ) : <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{request.status}</span>}
                </article>
              ))}
            </div>
          )}
        </section>
        <section id="requests" className="mt-8 scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Session booking requests</h2>
          {bookings.length === 0 ? <p className="mt-3 text-sm text-slate-500">No pending session bookings.</p> : <div className="mt-4 divide-y divide-slate-100">{bookings.map((booking) => <article key={booking.id} className="py-4"><div className="flex flex-wrap items-center gap-3"><div className="min-w-0 flex-1"><p className="font-semibold text-slate-800">{booking.session.title} · {booking.student.name}</p><p className="mt-1 text-sm text-slate-500">{booking.student.email} · {booking.session.startsAt.toLocaleString()} · {booking.deliveryPreference === "ONLINE" ? "Online" : "In person"}</p></div><form action={updateSessionBookingAction}><input type="hidden" name="bookingId" value={booking.id} /><input type="hidden" name="status" value="ACCEPTED" /><FormSubmitButton pendingText="Accepting…" className="rounded-lg bg-[#315dc8] px-3 py-2 text-xs font-semibold text-white">Accept</FormSubmitButton></form><form action={updateSessionBookingAction}><input type="hidden" name="bookingId" value={booking.id} /><input type="hidden" name="status" value="REJECTED" /><FormSubmitButton pendingText="Rejecting…" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Reject</FormSubmitButton></form></div><p className="mt-2 text-sm text-slate-600"><span className="font-medium">Learning goals:</span> {booking.requestMessage}</p></article>)}</div>}
        </section>
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-slate-900">Your students</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">{students.map((request) => <article key={request.id} className="rounded-lg bg-slate-50 p-4"><p className="font-semibold text-slate-800">{request.learner.name}</p><p className="mt-1 text-sm text-slate-500">{request.learner.email}</p><p className="mt-2 text-xs font-medium text-[#4d70b7]">Ongoing mentorship</p></article>)}{sessions.flatMap((session) => session.bookings.filter((booking) => booking.status === "ACCEPTED").map((booking) => <article key={booking.id} className="rounded-lg bg-slate-50 p-4"><p className="font-semibold text-slate-800">{booking.student.name}</p><p className="mt-1 text-xs font-medium text-[#4d70b7]">Accepted session · {session.title}</p></article>))}</div>
          {students.length === 0 && !sessions.some((session) => session.bookings.some((booking) => booking.status === "ACCEPTED")) && <p className="mt-3 text-sm text-slate-500">Students with accepted mentorships and session bookings will appear here.</p>}
        </section>
      </div>
    </main>
  );
}
