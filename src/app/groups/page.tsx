import Link from "next/link";
import { createStudentGroupAction, joinStudentGroupAction, leaveStudentGroupAction } from "@/app/actions/community";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/public-header";
import { FormSubmitButton } from "@/components/form-submit-button";

export default async function GroupsPage() {
  const user = await getCurrentUser();
  const canJoin = user?.role === "STUDENT";
  const groups = await prisma.group.findMany({
    include: { _count: { select: { members: true } }, members: { where: { userId: user?.id ?? "__public_visitor__" }, select: { id: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      {!user && <PublicHeader />}
      <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Link href={user ? roleHome(user.role) : "/"} className="text-sm font-semibold text-[#315dc8]">← {user ? "Dashboard" : "Home"}</Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#315dc8]">Shared curiosity, real momentum</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">Student groups</h1>
      <p className="mt-2 text-sm text-slate-500">Create a community around an interest, or join students who share yours.</p>
      {canJoin ? <form action={createStudentGroupAction} className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-3">
        <input name="name" required minLength={3} maxLength={80} placeholder="Group name" className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#7094df]" />
        <input name="interest" required minLength={2} maxLength={60} placeholder="Interest (e.g. Robotics)" className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#7094df]" />
        <input name="description" required minLength={10} maxLength={500} placeholder="What will your group explore?" className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#7094df]" />
        <FormSubmitButton pendingText="Creating group…" className="h-10 rounded-lg bg-[#315dc8] text-sm font-semibold text-white md:col-span-3">Create a group</FormSubmitButton>
      </form> : !user ? <div className="mt-6 rounded-xl border border-[#dce6f8] bg-[#f5f8ff] p-4 text-sm text-slate-600">Sign up to start a group or join a community. <Link href="/register" className="font-semibold text-[#315dc8]">Create your account →</Link></div> : <p className="mt-6 text-sm text-slate-500">Group membership and creation are available to student accounts.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => {
          const joined = group.members.length > 0;
          return <article key={group.id} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#4d70b7]">{group.interest}</p><Link href={`/groups/${group.id}`} className="mt-2 block text-lg font-semibold text-slate-900 hover:text-[#315dc8]">{group.name}</Link><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{group.description}</p><p className="mt-3 text-xs text-slate-400">{group._count.members} members · {group.mentor}</p><div className="mt-4 flex gap-2"><Link href={`/groups/${group.id}`} className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700">View group</Link>{canJoin && (joined ? <form action={leaveStudentGroupAction}><input type="hidden" name="groupId" value={group.id} /><FormSubmitButton pendingText="Leaving…" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">Leave</FormSubmitButton></form> : <form action={joinStudentGroupAction}><input type="hidden" name="groupId" value={group.id} /><FormSubmitButton pendingText="Joining…" className="rounded-lg bg-[#315dc8] px-3 py-2 text-xs font-semibold text-white">Join</FormSubmitButton></form>)}</div></article>;
        })}
      </div>
      </main>
    </>
  );
}
