import Link from "next/link";
import { redirect } from "next/navigation";
import { cancelSessionBookingAction } from "@/app/actions/sessions";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function BookingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(roleHome(user.role));
  const [bookings, eventBookings] = await Promise.all([
    prisma.booking.findMany({
      where: { studentId: user.id },
      include: {
        session: {
          include: {
            mentor: { select: { name: true, mentorProfile: { select: { company: true } } } },
            service: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.eventRegistration.findMany({
      where: { userId: user.id },
      include: { event: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-10">
      <Link href="/dashboard" className="text-sm font-semibold text-[#315dc8]">← Dashboard</Link>
      <h1 className="mt-5 text-3xl font-semibold text-slate-900">My bookings</h1>
      <p className="mt-2 text-sm text-slate-500">Track mentor session requests and group event registrations.</p>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">1:1 mentor sessions</h2>
        {bookings.length === 0 ? <p className="mt-3 text-sm text-slate-500">You haven’t requested a mentor session yet.</p> : (
          <div className="mt-3 divide-y divide-slate-100">
            {bookings.map((booking) => (
              <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{booking.session.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{booking.session.mentor.name} · {booking.session.mentor.mentorProfile?.company || "Mentor"} · {booking.session.startsAt.toLocaleString()}</p>
                  <p className="mt-1 text-xs text-slate-400">{booking.deliveryPreference === "ONLINE" ? "Online" : "In person"} · {booking.session.priceCents ? `$${(booking.session.priceCents / 100).toFixed(2)} · Payment pending/offline (no payment collected)` : "Free"}</p>
                  <p className="mt-2 text-sm text-slate-600">{booking.requestMessage}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#edf2fb] px-3 py-1 text-xs font-semibold text-[#4d70b7]">{booking.status}</span>
                  {["PENDING", "ACCEPTED"].includes(booking.status) && booking.session.startsAt > new Date() && (
                    <form action={cancelSessionBookingAction}><input type="hidden" name="bookingId" value={booking.id} /><FormSubmitButton pendingText="Cancelling…" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Cancel</FormSubmitButton></form>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">Workshops & group sessions</h2>
        {eventBookings.length === 0 ? <p className="mt-3 text-sm text-slate-500">No event registrations yet.</p> : (
          <div className="mt-3 divide-y divide-slate-100">
            {eventBookings.map((booking) => (
              <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div><p className="font-semibold text-slate-800">{booking.event.title}</p><p className="mt-1 text-sm text-slate-500">{booking.event.mentor} · {booking.event.startsAt.toLocaleString()} · {booking.event.priceCents ? `$${(booking.event.priceCents / 100).toFixed(2)} · Payment pending/offline (no payment collected)` : "Free"}</p></div>
                <span className="rounded-full bg-[#edf2fb] px-3 py-1 text-xs font-semibold text-[#4d70b7]">REGISTERED</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
