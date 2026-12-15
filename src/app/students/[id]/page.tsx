import { notFound } from "next/navigation";
import Link from "next/link";
import { sendFriendRequestAction } from "@/app/actions/community";
import { createContentReportAction } from "@/app/actions/reports";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/public-header";
import { FormSubmitButton } from "@/components/form-submit-button";

export default async function StudentDetailPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ requestSent?: string; reported?: string }>;
}) {
  const user = await getCurrentUser();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const student = await prisma.user.findFirst({
    where: { id, role: "STUDENT" },
    include: { studentProfile: true },
  });
  if (!student) notFound();

  const canConnect = user?.role === "STUDENT" && student.id !== user.id;
  const request = canConnect ? await prisma.friendship.findFirst({
    where: {
      OR: [
        { senderId: user.id, receiverId: student.id },
        { senderId: student.id, receiverId: user.id },
      ],
    },
  }) : null;

  return (
    <>
      {!user && <PublicHeader />}
      <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <Link href="/students" className="text-sm font-semibold text-[#315dc8]">← Browse students</Link>
      <article className="mt-6 rounded-xl border border-slate-200 bg-white p-6 md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><div className="grid h-14 w-14 place-items-center rounded-full bg-[#e8eefb] text-lg font-semibold text-[#4666ac]">{student.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div><h1 className="mt-4 text-3xl font-semibold text-slate-900">{student.name}</h1><p className="mt-2 text-slate-500">{[student.studentProfile?.degree, student.studentProfile?.department, student.studentProfile?.university].filter(Boolean).join(" · ") || "Student"}</p></div>
          {student.id !== user?.id && (canConnect ? query.requestSent ? <span className="rounded-lg bg-[#edf2fb] px-4 py-2 text-sm font-semibold text-[#4d70b7]">Request sent</span> : request?.status === "ACCEPTED" ? <span className="rounded-lg bg-[#edf2fb] px-4 py-2 text-sm font-semibold text-[#4d70b7]">You’re friends</span> : request?.status === "PENDING" ? <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-500">Request pending</span> : <form action={sendFriendRequestAction}><input type="hidden" name="receiverId" value={student.id} /><FormSubmitButton pendingText="Sending…" className="rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Send friend request</FormSubmitButton></form> : !user && <Link href="/register" className="rounded-lg bg-[#315dc8] px-4 py-2 text-sm font-semibold text-white">Join to connect</Link>)}
        </div>
        {student.studentProfile?.bio && <section className="mt-7"><h2 className="font-semibold text-slate-900">About</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{student.studentProfile.bio}</p></section>}
        {[
          ["Skills", student.studentProfile?.skills ?? []],
          ["Interests", student.studentProfile?.interests ?? []],
          ["Career goals", student.studentProfile?.careerGoals ?? []],
        ].map(([label, values]) => (
          <section key={label as string} className="mt-6"><h2 className="font-semibold text-slate-900">{label}</h2><div className="mt-2 flex flex-wrap gap-2">{(values as string[]).length ? (values as string[]).map((value) => <span key={value} className="rounded-full bg-[#f1f4f9] px-3 py-1 text-sm text-slate-600">{value}</span>) : <span className="text-sm text-slate-400">Not added yet</span>}</div></section>
        ))}
      </article>
      {user && user.role !== "ADMIN" && student.id !== user.id && <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Report this profile</h2>
        {query.reported ? <p className="mt-2 text-sm text-[#4d70b7]">Thanks. Your report was sent to the administrators.</p> : <form action={createContentReportAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input type="hidden" name="targetUserId" value={student.id} />
          <select name="reason" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="HARASSMENT">Harassment</option><option value="SPAM">Spam</option><option value="INAPPROPRIATE">Inappropriate content</option><option value="OTHER">Other</option></select>
          <input name="details" required minLength={10} maxLength={1000} placeholder="Briefly describe the issue (10-1000 characters)" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <FormSubmitButton pendingText="Submitting…" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Submit report</FormSubmitButton>
        </form>}
      </section>}
      </main>
    </>
  );
}
