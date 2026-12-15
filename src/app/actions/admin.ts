"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function setAccountSuspensionAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "ADMIN") throw new Error("Administrator access is required.");

  const parsed = z.object({
    userId: z.string().min(1),
    suspended: z.enum(["true", "false"]),
  }).safeParse({
    userId: formData.get("userId"),
    suspended: formData.get("suspended"),
  });
  if (!parsed.success) throw new Error("Invalid account update.");
  if (parsed.data.userId === admin.id) throw new Error("You cannot suspend your own account.");

  const suspended = parsed.data.suspended === "true";
  const update = await prisma.user.updateMany({
    where: { id: parsed.data.userId, role: { in: ["STUDENT", "MENTOR"] } },
    data: { isSuspended: suspended },
  });
  if (update.count !== 1) throw new Error("Account not found or cannot be moderated.");

  if (suspended) {
    await prisma.session.deleteMany({ where: { userId: parsed.data.userId } });
  }
  revalidatePath("/admin/dashboard");
}

export async function resolveContentReportAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "ADMIN") throw new Error("Administrator access is required.");
  const reportId = z.string().min(1).parse(formData.get("reportId"));
  const result = await prisma.report.updateMany({
    where: { id: reportId, status: "OPEN" },
    data: { status: "RESOLVED", resolvedAt: new Date() },
  });
  if (result.count !== 1) throw new Error("Report not found or already resolved.");
  revalidatePath("/admin/dashboard");
}
