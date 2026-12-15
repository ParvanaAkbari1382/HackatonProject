"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const requestSchema = z.object({ mentorId: z.string().min(1) });

export async function requestMentorshipAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("You must be signed in as a student.");

  const parsed = requestSchema.safeParse({ mentorId: formData.get("mentorId") });
  if (!parsed.success) throw new Error("Invalid mentor selection.");

  const mentor = await prisma.user.findFirst({
    where: { id: parsed.data.mentorId, role: "MENTOR" },
    select: { id: true },
  });
  if (!mentor) throw new Error("This mentor is no longer available.");

  const created = await prisma.mentorshipRequest.createMany({
    data: { learnerId: user.id, mentorId: mentor.id },
    skipDuplicates: true,
  });
  if (created.count > 0) {
    await prisma.notification.create({
      data: {
        userId: mentor.id,
        title: "New mentorship request",
        message: `${user.name} would like your mentorship.`,
        href: "/mentor/dashboard",
      },
    });
  }
  revalidatePath("/dashboard");
  revalidatePath("/mentors/[id]", "page");
}

export async function joinGroupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("You must be signed in as a student.");
  const id = z.string().min(1).parse(formData.get("groupId"));
  const group = await prisma.group.findUnique({ where: { id }, select: { id: true } });
  if (!group) throw new Error("This group is no longer available.");
  await prisma.groupMembership.createMany({
    data: { groupId: group.id, userId: user.id },
    skipDuplicates: true,
  });
  revalidatePath("/dashboard");
}

export async function registerEventAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("You must be signed in as a student.");
  const id = z.string().min(1).parse(formData.get("eventId"));
  const event = await prisma.mentorEvent.findUnique({ where: { id }, select: { id: true, seats: true } });
  if (!event) throw new Error("This session is no longer available.");
  const count = await prisma.eventRegistration.count({ where: { eventId: event.id } });
  if (count >= event.seats) throw new Error("This session is full.");
  await prisma.eventRegistration.createMany({
    data: { eventId: event.id, userId: user.id },
    skipDuplicates: true,
  });
  revalidatePath("/dashboard");
}

export async function updateMentorshipRequestAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("You must be signed in as a mentor.");
  const parsed = z.object({
    requestId: z.string().min(1),
    status: z.enum(["ACCEPTED", "DECLINED"]),
  }).safeParse({
    requestId: formData.get("requestId"),
    status: formData.get("status"),
  });
  if (!parsed.success) throw new Error("Invalid mentorship request update.");

  const request = await prisma.mentorshipRequest.findFirst({
    where: { id: parsed.data.requestId, mentorId: user.id, status: "PENDING" },
    select: { learnerId: true },
  });
  if (!request) throw new Error("This request is no longer available.");
  const result = await prisma.mentorshipRequest.updateMany({
    where: { id: parsed.data.requestId, mentorId: user.id, status: "PENDING" },
    data: { status: parsed.data.status },
  });
  if (result.count !== 1) throw new Error("This request is no longer available.");
  await prisma.notification.create({
    data: {
      userId: request.learnerId,
      title: parsed.data.status === "ACCEPTED" ? "Mentorship request accepted" : "Mentorship request declined",
      message: `${user.name} ${parsed.data.status === "ACCEPTED" ? "accepted" : "declined"} your mentorship request.`,
      href: "/bookings",
    },
  });
  revalidatePath("/mentor/dashboard");
}
