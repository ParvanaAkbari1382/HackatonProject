import { notFound } from "next/navigation";
import Link from "next/link";
import { createGroupPostAction, joinStudentGroupAction, leaveStudentGroupAction } from "@/app/actions/community";
import { createContentReportAction } from "@/app/actions/reports";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/public-header";
import { FormSubmitButton } from "@/components/form-submit-button";

export default async function GroupDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ reported?: string }> }) {
  const user = await getCurrentUser();
  const canJoin = user?.role === "STUDENT";
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const group = await prisma.group.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true } },
      members: { include: { user: { select: { id: true, name: true, studentProfile: { select: { university: true } } } } }, orderBy: { createdAt: "asc" } },
      posts: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!group) notFound();
  const joined = canJoin && group.members.some((member) => member.userId === user.id);

  return (
    <>
      {!user && <PublicHeader />}
      <main className="mx-auto min-h-screen max-w-4xl px-5 py-10">
      <Link href="/groups" className="text-sm font-semibold text-[#315dc8]">← All groups</Link>
      <header className="mt-5 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-[#4d70b7]">{group.interest}</p><h1 className="mt-2 text-3xl font-semibold text-slate-900">{group.name}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">{group.description}</p><p className="mt-3 text-xs text-slate-400">{group.members.length} members · {group.mentor}</p></div>
        {joined ? <form action={leaveStudentGroupAction}><input type="hidden" name="groupId" value={group.id} /><FormSubmitButton pendingText="Leaving…" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Leave group</FormSubmitButton></form> : canJoin ? <form action={joinStudentGroupAction}><input type="hidden" name="groupId" value={group.id} /><FormSubmitButton pendingText="Joining…" className="rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Join group</FormSubmitButton></form> : !user && <Link href="/register" className="rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Join the community</Link>}
      </header>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-xl font-semibold text-slate-900">Group conversation</h2>
        {joined && <form action={createGroupPostAction} className="mt-4"><input type="hidden" name="groupId" value={group.id} /><textarea name="content" required maxLength={2000} rows={3} placeholder="Share an idea, question, or resource with the group..." className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#7094df]" /><FormSubmitButton pendingText="Posting…" className="mt-2 rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Post to group</FormSubmitButton></form>}
        {!joined && <p className="mt-3 text-sm text-slate-500">{canJoin ? "Join this group to post and collaborate." : "Sign in as a student to join the conversation."}</p>}
        <div className="mt-5 divide-y divide-slate-100">{group.posts.map((post) => <article key={post.id} className="py-4"><p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.content}</p><p className="mt-2 text-xs text-slate-400">{post.author.name} · {post.createdAt.toLocaleString()}</p></article>)}{group.posts.length === 0 && <p className="py-4 text-sm text-slate-400">Start the conversation.</p>}</div>
      </section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 md:p-7">
        <h2 className="text-xl font-semibold text-slate-900">Members</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{group.members.map((member) => <div key={member.userId} className="rounded-lg bg-slate-50 p-3"><p className="text-sm font-semibold text-slate-800">{member.user.name}{member.userId === group.ownerId ? " · organizer" : ""}</p><p className="mt-1 text-xs text-slate-500">{member.user.studentProfile?.university || "Student"}</p></div>)}</div>
      </section>
      {user && user.role !== "ADMIN" && <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Report this group</h2>
        {query.reported ? <p className="mt-2 text-sm text-[#4d70b7]">Thanks. Your report was sent to the administrators.</p> : <form action={createContentReportAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input type="hidden" name="groupId" value={group.id} />
          <select name="reason" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="HARASSMENT">Harassment</option><option value="SPAM">Spam</option><option value="INAPPROPRIATE">Inappropriate content</option><option value="OTHER">Other</option></select>
          <input name="details" required minLength={10} maxLength={1000} placeholder="Briefly describe the issue (10-1000 characters)" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <FormSubmitButton pendingText="Submitting…" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Submit report</FormSubmitButton>
        </form>}
      </section>}
      </main>
    </>
  );
}
