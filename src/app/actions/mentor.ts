"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const profileSchema = z.object({
  headline: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(120),
  bio: z.string().trim().min(10).max(2000),
  expertise: z.string().trim().max(1000),
  skills: z.string().trim().max(1000),
  yearsExperience: z.coerce.number().int().min(0).max(70),
});

function list(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 30);
}

export async function saveMentorProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can edit mentor profiles.");
  const parsed = profileSchema.safeParse({
    headline: formData.get("headline"),
    company: formData.get("company"),
    location: formData.get("location"),
    bio: formData.get("bio"),
    expertise: formData.get("expertise"),
    skills: formData.get("skills"),
    yearsExperience: formData.get("yearsExperience"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid mentor profile.");
  const data = {
    ...parsed.data,
    expertise: list(parsed.data.expertise),
    skills: list(parsed.data.skills),
  };
  await prisma.mentorProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });
  revalidatePath("/mentor/dashboard");
  revalidatePath("/mentors");
  revalidatePath(`/mentors/${user.id}`);
  redirect("/mentor/dashboard?profileSaved=1");
}

const serviceSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(1000),
  serviceType: z.enum([
    "FREE_ONE_TO_ONE",
    "PAID_ONE_TO_ONE",
    "MONTHLY_MENTORING",
    "GROUP_MENTORING",
    "SEMINAR",
    "WORKSHOP",
  ]),
  price: z.string().trim().min(1).regex(/^\d+(\.\d{1,2})?$/).transform(Number).pipe(z.number().min(0).max(100000)),
  durationMins: z.coerce.number().int().min(15).max(480),
  capacity: z.coerce.number().int().min(1).max(1000),
  delivery: z.enum(["ONLINE", "IN_PERSON"]),
  location: z.string().trim().max(200),
  startsAt: z.string().min(1),
}).superRefine((service, context) => {
  if (service.delivery === "IN_PERSON" && !service.location) {
    context.addIssue({ code: "custom", path: ["location"], message: "Add the in-person meeting location." });
  }
  if (service.serviceType === "FREE_ONE_TO_ONE" && service.price !== 0) {
    context.addIssue({ code: "custom", path: ["price"], message: "Free one-to-one coaching must have a price of zero." });
  }
  if (service.serviceType === "PAID_ONE_TO_ONE" && service.price <= 0) {
    context.addIssue({ code: "custom", path: ["price"], message: "Paid one-to-one coaching must have a price above zero." });
  }
  const groupTypes = ["GROUP_MENTORING", "SEMINAR", "WORKSHOP"];
  if (groupTypes.includes(service.serviceType) && service.capacity < 2) {
    context.addIssue({ code: "custom", path: ["capacity"], message: "Group services need capacity for at least two students." });
  }
  if (!groupTypes.includes(service.serviceType) && service.capacity !== 1) {
    context.addIssue({ code: "custom", path: ["capacity"], message: "One-to-one and monthly services have capacity for one student." });
  }
});

export async function createMentorServiceAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can create services.");
  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    serviceType: formData.get("serviceType"),
    price: formData.get("price"),
    durationMins: formData.get("durationMins"),
    capacity: formData.get("capacity"),
    delivery: formData.get("delivery"),
    location: formData.get("location") ?? "",
    startsAt: formData.get("startsAt"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid service details.");
  const startsAt = new Date(parsed.data.startsAt);
  if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
    throw new Error("Choose an available date and time in the future.");
  }
  const priceCents = Math.round(parsed.data.price * 100);

  await prisma.$transaction(async (transaction) => {
    const service = await transaction.mentorshipService.create({
      data: {
        mentorId: user.id,
        title: parsed.data.title,
        description: parsed.data.description,
        serviceType: parsed.data.serviceType,
        durationMins: parsed.data.durationMins,
        priceCents,
        capacity: parsed.data.capacity,
        delivery: parsed.data.delivery,
        location: parsed.data.delivery === "IN_PERSON" ? parsed.data.location : null,
      },
    });
    await transaction.availability.create({
      data: {
        mentorId: user.id,
        serviceId: service.id,
        title: service.title,
        startsAt,
        durationMins: service.durationMins,
        priceCents,
        capacity: service.capacity,
      },
    });
  });
  revalidatePath("/mentor/dashboard");
  revalidatePath("/mentors");
  revalidatePath(`/mentors/${user.id}`);
  redirect("/mentor/dashboard?serviceCreated=1");
}

export async function addMentorAvailabilityAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can set availability.");
  const parsed = z.object({
    serviceId: z.string().min(1),
    startsAt: z.string().min(1),
  }).safeParse({ serviceId: formData.get("serviceId"), startsAt: formData.get("startsAt") });
  if (!parsed.success) throw new Error("Choose a service and date.");
  const startsAt = new Date(parsed.data.startsAt);
  if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) throw new Error("Choose a future date and time.");
  const service = await prisma.mentorshipService.findFirst({
    where: { id: parsed.data.serviceId, mentorId: user.id },
    select: { id: true, title: true, durationMins: true, priceCents: true, capacity: true },
  });
  if (!service) throw new Error("Service not found.");
  await prisma.availability.create({
    data: {
      mentorId: user.id,
      serviceId: service.id,
      title: service.title,
      startsAt,
      durationMins: service.durationMins,
      priceCents: service.priceCents,
      capacity: service.capacity,
    },
  });
  revalidatePath("/mentor/dashboard");
  revalidatePath("/mentors/[id]", "page");
}

export async function updateMentorSessionAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can manage their sessions.");
  const parsed = z.object({
    sessionId: z.string().min(1),
    startsAt: z.string().min(1),
  }).safeParse({ sessionId: formData.get("sessionId"), startsAt: formData.get("startsAt") });
  if (!parsed.success) throw new Error("Invalid session update.");
  const startsAt = new Date(parsed.data.startsAt);
  if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) throw new Error("Choose a future date and time.");
  const updated = await prisma.availability.updateMany({
    where: { id: parsed.data.sessionId, mentorId: user.id, isAvailable: true, reservedCount: 0 },
    data: { startsAt },
  });
  if (updated.count !== 1) throw new Error("This session can no longer be changed.");
  revalidatePath("/mentor/dashboard");
  revalidatePath("/mentors/[id]", "page");
}

export async function cancelMentorSessionAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can manage their sessions.");
  const sessionId = z.string().min(1).parse(formData.get("sessionId"));
  const updated = await prisma.availability.updateMany({
    where: { id: sessionId, mentorId: user.id, isAvailable: true, reservedCount: 0 },
    data: { isAvailable: false },
  });
  if (updated.count !== 1) throw new Error("This session has already been booked or cancelled.");
  revalidatePath("/mentor/dashboard");
  revalidatePath("/mentors/[id]", "page");
}
