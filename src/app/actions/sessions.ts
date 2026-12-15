"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function bookMentorSessionAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can book mentor sessions.");
  const parsed = z.object({
    sessionId: z.string().min(1),
    requestMessage: z.string().trim().min(10).max(1000),
    deliveryPreference: z.enum(["ONLINE", "IN_PERSON"]),
  }).safeParse({
    sessionId: formData.get("sessionId"),
    requestMessage: formData.get("requestMessage"),
    deliveryPreference: formData.get("deliveryPreference"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid booking request.");

  await prisma.$transaction(async (transaction) => {
    const now = new Date();
    const duplicate = await transaction.booking.findUnique({
      where: { sessionId_studentId: { sessionId: parsed.data.sessionId, studentId: user.id } },
      select: { id: true },
    });
    if (duplicate) throw new Error("You have already requested this session.");
    const slot = await transaction.availability.findFirst({
      where: { id: parsed.data.sessionId, isAvailable: true, startsAt: { gt: now } },
      include: { service: { select: { delivery: true } } },
    });
    if (!slot) throw new Error("This session is no longer available.");
    const supportedDelivery = slot.service?.delivery ?? "ONLINE";
    if (parsed.data.deliveryPreference !== supportedDelivery) {
      throw new Error("The requested delivery mode is not available for this service.");
    }

    const reserved = await transaction.availability.updateMany({
      where: {
        id: slot.id,
        isAvailable: true,
        startsAt: { gt: now },
        reservedCount: { lt: slot.capacity },
      },
      data: { reservedCount: { increment: 1 } },
    });
    if (reserved.count !== 1) throw new Error("This session has just been booked by someone else.");
    const updatedSlot = await transaction.availability.findUnique({
      where: { id: slot.id },
      select: { reservedCount: true, capacity: true },
    });
    if (updatedSlot && updatedSlot.reservedCount >= updatedSlot.capacity) {
      await transaction.availability.update({
        where: { id: slot.id },
        data: { isAvailable: false },
      });
    }

    await transaction.booking.create({
      data: {
        sessionId: slot.id,
        studentId: user.id,
        status: "PENDING",
        requestMessage: parsed.data.requestMessage,
        deliveryPreference: parsed.data.deliveryPreference,
      },
    });
    await transaction.notification.createMany({
      data: [
        {
          userId: user.id,
          title: "Session booking requested",
          message: `Your request for "${slot.title}" is pending mentor confirmation.`,
          href: "/bookings",
        },
        {
          userId: slot.mentorId,
          title: "New session booking",
          message: `${user.name} requested "${slot.title}". Goal: ${parsed.data.requestMessage.slice(0, 180)}`,
          href: "/mentor/dashboard",
        },
      ],
    });
  });

  revalidatePath("/bookings");
  revalidatePath("/mentors/[id]", "page");
  revalidatePath("/notifications");
}

export async function updateSessionBookingAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only mentors can manage session bookings.");
  const parsed = z.object({
    bookingId: z.string().min(1),
    status: z.enum(["ACCEPTED", "REJECTED"]),
  }).safeParse({ bookingId: formData.get("bookingId"), status: formData.get("status") });
  if (!parsed.success) throw new Error("Invalid booking update.");

  await prisma.$transaction(async (transaction) => {
    const booking = await transaction.booking.findFirst({
      where: { id: parsed.data.bookingId, status: "PENDING", session: { is: { mentorId: user.id } } },
      select: { studentId: true, sessionId: true, session: { select: { title: true } } },
    });
    if (!booking) throw new Error("This booking is no longer available.");
    const updated = await transaction.booking.updateMany({
      where: { id: parsed.data.bookingId, status: "PENDING", session: { is: { mentorId: user.id } } },
      data: { status: parsed.data.status },
    });
    if (updated.count !== 1) throw new Error("This booking has already been handled.");
    if (parsed.data.status === "REJECTED") {
      const released = await transaction.availability.updateMany({
        where: { id: booking.sessionId, reservedCount: { gt: 0 } },
        data: { isAvailable: true, reservedCount: { decrement: 1 } },
      });
      if (released.count !== 1) throw new Error("This session capacity could not be released.");
    }
    await transaction.notification.create({
      data: {
        userId: booking.studentId,
        title: parsed.data.status === "ACCEPTED" ? "Session booking accepted" : "Session booking rejected",
        message: `${user.name} ${parsed.data.status === "ACCEPTED" ? "accepted" : "rejected"} "${booking.session.title}".`,
        href: "/bookings",
      },
    });
  });
  revalidatePath("/mentor/dashboard");
  revalidatePath("/bookings");
}

export async function cancelSessionBookingAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can cancel their bookings.");
  const bookingId = z.string().min(1).parse(formData.get("bookingId"));
  await prisma.$transaction(async (transaction) => {
    const booking = await transaction.booking.findFirst({
      where: { id: bookingId, studentId: user.id, status: { in: ["PENDING", "ACCEPTED"] }, session: { startsAt: { gt: new Date() } } },
      select: { sessionId: true, session: { select: { mentorId: true, title: true } } },
    });
    if (!booking) throw new Error("This booking can no longer be cancelled.");
    const cancelled = await transaction.booking.updateMany({
      where: { id: bookingId, studentId: user.id, status: { in: ["PENDING", "ACCEPTED"] } },
      data: { status: "CANCELLED" },
    });
    if (cancelled.count !== 1) throw new Error("This booking has already changed.");
    const released = await transaction.availability.updateMany({
      where: { id: booking.sessionId, reservedCount: { gt: 0 } },
      data: { isAvailable: true, reservedCount: { decrement: 1 } },
    });
    if (released.count !== 1) throw new Error("This session capacity could not be released.");
    await transaction.notification.create({
      data: {
        userId: booking.session.mentorId,
        title: "Session booking cancelled",
        message: `${user.name} cancelled "${booking.session.title}".`,
        href: "/mentor/dashboard",
      },
    });
  });
  revalidatePath("/bookings");
  revalidatePath("/notifications");
  revalidatePath("/mentor/dashboard");
}

export async function completeSessionBookingAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MENTOR") throw new Error("Only the session mentor can complete bookings.");
  const bookingId = z.string().min(1).parse(formData.get("bookingId"));
  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: "ACCEPTED",
      session: { is: { mentorId: user.id, startsAt: { lt: new Date() } } },
    },
    data: { status: "COMPLETED" },
  });
  if (updated.count !== 1) throw new Error("Only an accepted past session can be marked complete.");
  revalidatePath("/mentor/dashboard");
  revalidatePath("/bookings");
}
