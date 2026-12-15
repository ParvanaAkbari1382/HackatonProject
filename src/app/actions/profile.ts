"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const profileSchema = z.object({
  university: z.string().trim().max(120),
  department: z.string().trim().max(120),
  degree: z.string().trim().max(120),
  skills: z.string().trim().max(1000),
  interests: z.string().trim().max(1000),
  careerGoals: z.string().trim().max(1000),
  bio: z.string().trim().max(1000),
});

function list(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 30);
}

export async function saveStudentProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can edit student profiles.");
  const parsed = profileSchema.safeParse({
    university: formData.get("university"),
    department: formData.get("department"),
    degree: formData.get("degree"),
    skills: formData.get("skills"),
    interests: formData.get("interests"),
    careerGoals: formData.get("careerGoals"),
    bio: formData.get("bio"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid profile details.");

  await prisma.studentProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      university: parsed.data.university,
      department: parsed.data.department,
      degree: parsed.data.degree,
      skills: list(parsed.data.skills),
      interests: list(parsed.data.interests),
      careerGoals: list(parsed.data.careerGoals),
      bio: parsed.data.bio,
    },
    update: {
      university: parsed.data.university,
      department: parsed.data.department,
      degree: parsed.data.degree,
      skills: list(parsed.data.skills),
      interests: list(parsed.data.interests),
      careerGoals: list(parsed.data.careerGoals),
      bio: parsed.data.bio,
    },
  });
  revalidatePath("/students");
  revalidatePath(`/students/${user.id}`);
  redirect("/profile?saved=1");
}
