"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createSession, destroySession, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type AuthState = { error?: string };

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(72),
  role: z.enum(["STUDENT", "MENTOR"]),
  headline: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(500).optional(),
  expertise: z.string().trim().max(300).optional(),
}).superRefine((data, context) => {
  if (data.role === "MENTOR" && !data.headline) {
    context.addIssue({ code: "custom", path: ["headline"], message: "Add your professional headline." });
  }
  if (data.role === "MENTOR" && !data.company) {
    context.addIssue({ code: "custom", path: ["company"], message: "Add your company or organization." });
  }
});

export async function signInAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user || user.isSuspended || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "That email and password combination did not match." };
  }

  await createSession(user.id);
  redirect(roleHome(user.role));
}

export async function signUpAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    headline: formData.get("headline") || undefined,
    company: formData.get("company") || undefined,
    bio: formData.get("bio") || undefined,
    expertise: formData.get("expertise") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const email = parsed.data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) return { error: "An account with that email already exists." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      ...(parsed.data.role === "MENTOR" && {
        mentorProfile: {
          create: {
            headline: parsed.data.headline ?? "",
            company: parsed.data.company ?? "",
            location: "Remote",
            bio: parsed.data.bio || "New mentor on Mentorship Bridge.",
            expertise: parsed.data.expertise
              ? parsed.data.expertise.split(",").map((interest) => interest.trim()).filter(Boolean)
              : [],
            skills: [],
            yearsExperience: 0,
          },
        },
      }),
    },
  });

  await createSession(user.id);
  redirect(roleHome(user.role));
}

export async function signOutAction() {
  await destroySession();
  redirect("/login");
}
