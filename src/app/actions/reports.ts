"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const reportSchema = z.object({
  targetUserId: z.string().optional(),
  groupId: z.string().optional(),
  reason: z.enum(["HARASSMENT", "SPAM", "INAPPROPRIATE", "OTHER"]),
  details: z.string().trim().min(10).max(1000),
}).refine(
  (value) => Boolean(value.targetUserId) !== Boolean(value.groupId),
  "Choose exactly one account or group to report.",
);

export async function createContentReportAction(formData: FormData) {
  const reporter = await getCurrentUser();
  if (!reporter || reporter.role === "ADMIN") throw new Error("Sign in with a student or mentor account to submit a report.");
  const parsed = reportSchema.safeParse({
    targetUserId: formData.get("targetUserId") || undefined,
    groupId: formData.get("groupId") || undefined,
    reason: formData.get("reason"),
    details: formData.get("details"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid report.");

  const { targetUserId, groupId, reason, details } = parsed.data;
  if (targetUserId) {
    if (targetUserId === reporter.id) throw new Error("You cannot report your own account.");
    const target = await prisma.user.findFirst({
      where: { id: targetUserId, role: { in: ["STUDENT", "MENTOR"] } },
      select: { id: true },
    });
    if (!target) throw new Error("Account not found.");
  }
  if (groupId) {
    const group = await prisma.group.findUnique({ where: { id: groupId }, select: { id: true } });
    if (!group) throw new Error("Group not found.");
  }

  await prisma.report.create({
    data: { reporterId: reporter.id, targetUserId, groupId, reason, details },
  });
  revalidatePath("/admin/dashboard");
  if (targetUserId) revalidatePath(`/students/${targetUserId}`);
  if (groupId) revalidatePath(`/groups/${groupId}`);
  redirect(targetUserId ? `/students/${targetUserId}?reported=1` : `/groups/${groupId}?reported=1`);
}
