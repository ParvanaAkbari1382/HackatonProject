import { redirect } from "next/navigation";
import { saveStudentProfileAction } from "@/app/actions/profile";
import { FormSubmitButton } from "@/components/form-submit-button";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

function csv(items: string[]) {
  return items.join(", ");
}

export default async function StudentProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(roleHome(user.role));
  const profile = await prisma.studentProfile.findUnique({ where: { userId: user.id } });

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <a href="/dashboard" className="text-sm font-semibold text-[#315dc8]">← Student dashboard</a>
      <h1 className="mt-5 text-3xl font-semibold text-slate-900">Your student profile</h1>
      <p className="mt-2 text-sm text-slate-500">Share what you’re learning and where you hope to go. Other students can discover this profile.</p>
      <form action={saveStudentProfileAction} className="mt-7 grid gap-5 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2 md:p-7">
        <label className="text-sm font-medium text-slate-700">University<input name="university" defaultValue={profile?.university} maxLength={120} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="University name" /></label>
        <label className="text-sm font-medium text-slate-700">Department<input name="department" defaultValue={profile?.department} maxLength={120} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="Department or faculty" /></label>
        <label className="text-sm font-medium text-slate-700">Degree<input name="degree" defaultValue={profile?.degree} maxLength={120} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="e.g. BSc Computer Science" /></label>
        <label className="text-sm font-medium text-slate-700">Skills <span className="font-normal text-slate-400">(comma separated)</span><input name="skills" defaultValue={csv(profile?.skills ?? [])} maxLength={1000} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="Research, Python, teamwork" /></label>
        <label className="text-sm font-medium text-slate-700 md:col-span-2">Interests <span className="font-normal text-slate-400">(comma separated)</span><input name="interests" defaultValue={csv(profile?.interests ?? [])} maxLength={1000} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="Design, entrepreneurship, climate" /></label>
        <label className="text-sm font-medium text-slate-700 md:col-span-2">Career goals <span className="font-normal text-slate-400">(comma separated)</span><input name="careerGoals" defaultValue={csv(profile?.careerGoals ?? [])} maxLength={1000} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-[#7094df]" placeholder="Product designer, launch a startup" /></label>
        <label className="text-sm font-medium text-slate-700 md:col-span-2">About you<textarea name="bio" defaultValue={profile?.bio} maxLength={1000} rows={4} className="mt-2 w-full rounded-lg border border-slate-200 p-3 font-normal outline-none focus:border-[#7094df]" placeholder="A few words about what you’re learning and what you’re looking for..." /></label>
        <FormSubmitButton pendingText="Saving profile…" className="h-11 rounded-lg bg-[#315dc8] px-5 text-sm font-semibold text-white hover:bg-[#244ba9] md:col-span-2">Save profile</FormSubmitButton>
      </form>
    </main>
  );
}
