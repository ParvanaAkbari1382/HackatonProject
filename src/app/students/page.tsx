import Link from "next/link";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendFriendRequestAction } from "@/app/actions/community";
import { PublicHeader } from "@/components/public-header";
import { FormSubmitButton } from "@/components/form-submit-button";

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getCurrentUser();
  const currentStudentId = user?.role === "STUDENT" ? user.id : null;
  const canConnect = currentStudentId !== null;
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const students = await prisma.user.findMany({
    where: {
      role: "STUDENT",
      ...(currentStudentId ? { id: { not: currentStudentId } } : {}),
      ...(query && {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { studentProfile: { is: { university: { contains: query, mode: "insensitive" } } } },
          { studentProfile: { is: { interests: { has: query } } } },
        ],
      }),
    },
    include: { studentProfile: true },
    orderBy: { name: "asc" },
    take: 50,
  });
  const requests = currentStudentId ? await prisma.friendship.findMany({
    where: {
      OR: [
        { senderId: currentStudentId, receiverId: { in: students.map((student) => student.id) } },
        { receiverId: currentStudentId, senderId: { in: students.map((student) => student.id) } },
      ],
    },
  }) : [];
  const relationshipByUser = new Map(requests.map((request) => [
    request.senderId === currentStudentId ? request.receiverId : request.senderId,
    request.status,
  ]));

  return (
    <>
    {!user && <PublicHeader />}
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Link href={user ? roleHome(user.role) : "/"} className="text-sm font-semibold text-[#315dc8]">← {user ? "Dashboard" : "Home"}</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#315dc8]">The student community</p><h1 className="mt-2 text-3xl font-semibold text-slate-900">Find your people</h1><p className="mt-2 text-sm text-slate-500">Meet students who share your interests and goals.</p></div>
        {canConnect ? <div className="flex gap-2"><Link href="/profile" className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">Edit my profile</Link><Link href="/friends" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white">Friend requests</Link></div> : !user && <Link href="/register" className="rounded-lg bg-[#315dc8] px-4 py-2.5 text-sm font-semibold text-white">Join to connect</Link>}
      </div>
      <form className="mt-6 flex gap-2"><input name="q" defaultValue={query} placeholder="Search name, university, or interest" className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#7094df]" /><button className="rounded-lg bg-[#315dc8] px-5 text-sm font-semibold text-white">Search</button></form>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {students.map((student) => {
          const relationship = relationshipByUser.get(student.id);
          return (
            <article key={student.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[#e8eefb] font-semibold text-[#4666ac]">{student.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
              <Link href={`/students/${student.id}`} className="mt-3 block text-lg font-semibold text-slate-900 hover:text-[#315dc8]">{student.name}</Link>
              <p className="mt-1 text-sm text-slate-500">{[student.studentProfile?.degree, student.studentProfile?.university].filter(Boolean).join(" · ") || "Student profile"}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{(student.studentProfile?.interests ?? []).slice(0, 4).map((interest) => <span key={interest} className="rounded-full bg-[#f1f4f9] px-2.5 py-1 text-xs text-slate-600">{interest}</span>)}</div>
              <div className="mt-4 flex gap-2">
                <Link href={`/students/${student.id}`} className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700">View profile</Link>
                {canConnect ? relationship === "ACCEPTED" ? <span className="flex-1 self-center text-center text-xs font-semibold text-[#4d70b7]">Friends</span> : relationship === "PENDING" ? <span className="flex-1 self-center text-center text-xs text-slate-400">Request pending</span> : <form action={sendFriendRequestAction} className="flex-1"><input type="hidden" name="receiverId" value={student.id} /><FormSubmitButton pendingText="Sending…" className="w-full rounded-lg bg-[#315dc8] py-2 text-xs font-semibold text-white">Add friend</FormSubmitButton></form> : !user && <Link href="/register" className="flex-1 rounded-lg bg-[#315dc8] py-2 text-center text-xs font-semibold text-white">Connect</Link>}
              </div>
            </article>
          );
        })}
      </div>
      {students.length === 0 && <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No student profiles matched. Try a different search or complete your profile.</p>}
    </main>
    </>
  );
}
