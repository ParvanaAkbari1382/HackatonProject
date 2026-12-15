import { redirect } from "next/navigation";
import Link from "next/link";
import { respondFriendRequestAction } from "@/app/actions/community";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function FriendsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(roleHome(user.role));
  const [incoming, accepted] = await Promise.all([
    prisma.friendship.findMany({
      where: { receiverId: user.id, status: "PENDING" },
      include: { sender: { select: { id: true, name: true, studentProfile: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.friendship.findMany({
      where: { status: "ACCEPTED", OR: [{ senderId: user.id }, { receiverId: user.id }] },
      include: { sender: { select: { id: true, name: true, studentProfile: true } }, receiver: { select: { id: true, name: true, studentProfile: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <Link href="/students" className="text-sm font-semibold text-[#315dc8]">← Browse students</Link>
      <h1 className="mt-5 text-3xl font-semibold text-slate-900">Friends & requests</h1>
      <section className="mt-7 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">Incoming requests <span className="ml-1 text-sm font-medium text-slate-400">{incoming.length}</span></h2>
        {incoming.length === 0 ? <p className="mt-4 text-sm text-slate-500">You’re all caught up. Discover students to make new connections.</p> : <div className="mt-4 divide-y divide-slate-100">{incoming.map((request) => <article key={request.id} className="flex flex-wrap items-center gap-3 py-4"><div className="min-w-0 flex-1"><Link href={`/students/${request.sender.id}`} className="font-semibold text-slate-900 hover:text-[#315dc8]">{request.sender.name}</Link><p className="text-sm text-slate-500">{request.sender.studentProfile?.university || "Student"} · {request.sender.studentProfile?.degree || "Profile"}</p></div><form action={respondFriendRequestAction}><input type="hidden" name="requestId" value={request.id} /><input type="hidden" name="status" value="ACCEPTED" /><FormSubmitButton pendingText="Accepting…" className="rounded-lg bg-[#315dc8] px-3 py-2 text-xs font-semibold text-white">Accept</FormSubmitButton></form><form action={respondFriendRequestAction}><input type="hidden" name="requestId" value={request.id} /><input type="hidden" name="status" value="DECLINED" /><FormSubmitButton pendingText="Declining…" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Decline</FormSubmitButton></form></article>)}</div>}
      </section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">Your friends <span className="ml-1 text-sm font-medium text-slate-400">{accepted.length}</span></h2>
        {accepted.length === 0 ? <p className="mt-4 text-sm text-slate-500">Accepted friend connections will appear here.</p> : <div className="mt-4 divide-y divide-slate-100">{accepted.map((request) => { const friend = request.senderId === user.id ? request.receiver : request.sender; return <Link key={request.id} href={`/students/${friend.id}`} className="flex items-center justify-between py-4"><span className="font-medium text-slate-800">{friend.name}</span><span className="text-sm text-[#4d70b7]">View profile →</span></Link>; })}</div>}
      </section>
    </main>
  );
}
