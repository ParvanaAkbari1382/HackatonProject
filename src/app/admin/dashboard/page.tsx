import { redirect } from "next/navigation";
import { ShieldCheck, Sparkles } from "lucide-react";
import { resolveContentReportAction, setAccountSuspensionAction } from "@/app/actions/admin";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect(roleHome(user.role));

  const [
    totalUsers,
    totalStudents,
    totalMentors,
    totalGroups,
    totalServices,
    totalBookings,
    accounts,
    groups,
    reports,
    bookings,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "MENTOR" } }),
    prisma.group.count(),
    prisma.mentorshipService.count(),
    prisma.booking.count(),
    prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, isSuspended: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    prisma.group.findMany({
      include: { owner: { select: { name: true } }, _count: { select: { members: true, posts: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.report.findMany({
      include: { reporter: { select: { name: true, email: true } }, targetUser: { select: { name: true, email: true } }, group: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      include: {
        student: { select: { name: true, email: true } },
        session: {
          include: {
            mentor: { select: { name: true } },
            service: { select: { title: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const stats = [
    ["Total users", totalUsers],
    ["Students", totalStudents],
    ["Mentors", totalMentors],
    ["Groups", totalGroups],
    ["Mentorship services", totalServices],
    ["Bookings", totalBookings],
  ] as const;

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:px-10">
        <a href="/admin/dashboard" className="flex items-center gap-2 font-bold text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e8eefb] text-[#315dc8]"><ShieldCheck size={18} /></span>bridge <span className="text-sm font-medium text-slate-400">/ Administration</span></a>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#4d70b7]"><Sparkles size={15} /> ADMINISTRATOR</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Platform overview</h1>
        <p className="mt-2 text-slate-500">Signed in as {user.name}. Public registration cannot create admin accounts.</p>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map(([label, count]) => (
            <article key={label} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold text-slate-900">{count}</p></article>
          ))}
        </section>

        <section id="accounts" className="mt-8 scroll-mt-28 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">User accounts</h2><p className="mt-1 text-xs text-slate-500">Suspending an account revokes its active sessions. Administrator accounts are protected.</p></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3 font-medium">Name / email</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Joined</th><th className="px-5 py-3 font-medium">Status / action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((account) => <tr key={account.id}>
                  <td className="px-5 py-3"><p className="font-medium text-slate-800">{account.name}</p><p className="text-xs text-slate-500">{account.email}</p></td>
                  <td className="px-5 py-3 text-slate-600">{account.role}</td>
                  <td className="px-5 py-3 text-slate-500">{account.createdAt.toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    {account.role === "ADMIN" ? <span className="text-xs font-medium text-slate-400">Protected admin</span> : <div className="flex items-center gap-3">
                      <span className={account.isSuspended ? "text-xs font-medium text-red-600" : "text-xs font-medium text-emerald-700"}>{account.isSuspended ? "Suspended" : "Active"}</span>
                      <form action={setAccountSuspensionAction}>
                        <input type="hidden" name="userId" value={account.id} />
                        <input type="hidden" name="suspended" value={String(!account.isSuspended)} />
                        <FormSubmitButton pendingText={account.isSuspended ? "Reactivating…" : "Suspending…"} className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">{account.isSuspended ? "Reactivate" : "Suspend"}</FormSubmitButton>
                      </form>
                    </div>}
                  </td>
                </tr>)}
                {accounts.length === 0 && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400">No accounts yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section id="groups" className="mt-8 scroll-mt-28 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Student groups</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3 font-medium">Group</th><th className="px-5 py-3 font-medium">Organizer</th><th className="px-5 py-3 font-medium">Members / posts</th><th className="px-5 py-3 font-medium">Created</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((group) => <tr key={group.id}><td className="px-5 py-3"><p className="font-medium text-slate-800">{group.name}</p><p className="text-xs text-slate-500">{group.interest} · {group.description}</p></td><td className="px-5 py-3 text-slate-600">{group.owner?.name ?? group.mentor}</td><td className="px-5 py-3 text-slate-600">{group._count.members} / {group._count.posts}</td><td className="px-5 py-3 text-slate-500">{group.createdAt.toLocaleDateString()}</td></tr>)}
                {groups.length === 0 && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400">No groups yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section id="reports" className="mt-8 scroll-mt-28 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Content reports</h2></div>
          <div className="divide-y divide-slate-100">
            {reports.map((report) => <article key={report.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-slate-800">{report.targetUser ? `Account: ${report.targetUser.name}` : `Group: ${report.group?.name ?? "Deleted group"}`}</span><span className={report.status === "OPEN" ? "rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700" : "rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"}>{report.status}</span><span className="text-xs text-slate-400">{report.reason}</span></div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{report.details}</p>
                <p className="mt-2 text-xs text-slate-400">Reported by {report.reporter.name} ({report.reporter.email}) · {report.createdAt.toLocaleString()}</p>
              </div>
              {report.status === "OPEN" && <form action={resolveContentReportAction} className="shrink-0"><input type="hidden" name="reportId" value={report.id} /><FormSubmitButton pendingText="Saving…" className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600">Mark resolved</FormSubmitButton></form>}
            </article>)}
            {reports.length === 0 && <p className="p-8 text-center text-sm text-slate-400">No reports have been submitted.</p>}
          </div>
        </section>

        <section id="bookings" className="mt-8 scroll-mt-28 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Mentorship bookings</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3 font-medium">Student</th><th className="px-5 py-3 font-medium">Mentor / service</th><th className="px-5 py-3 font-medium">Session date</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Requested</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => <tr key={booking.id}>
                  <td className="px-5 py-3"><p className="font-medium text-slate-800">{booking.student.name}</p><p className="text-xs text-slate-500">{booking.student.email}</p></td>
                  <td className="px-5 py-3"><p className="font-medium text-slate-700">{booking.session.mentor.name}</p><p className="text-xs text-slate-500">{booking.session.service?.title ?? booking.session.title}</p></td>
                  <td className="px-5 py-3 text-slate-600">{booking.session.startsAt.toLocaleString()}</td>
                  <td className="px-5 py-3 text-slate-600">{booking.status}</td>
                  <td className="px-5 py-3 text-slate-500">{booking.createdAt.toLocaleDateString()}</td>
                </tr>)}
                {bookings.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No bookings yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
