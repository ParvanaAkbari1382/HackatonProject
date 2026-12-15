"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function sendFriendRequestAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can send friend requests.");
  const parsed = z.object({ receiverId: z.string().min(1) }).safeParse({ receiverId: formData.get("receiverId") });
  if (!parsed.success || parsed.data.receiverId === user.id) throw new Error("Invalid friend request.");

  const receiver = await prisma.user.findFirst({
    where: { id: parsed.data.receiverId, role: "STUDENT" },
    select: { id: true },
  });
  if (!receiver) throw new Error("Student profile not found.");

  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { senderId: user.id, receiverId: receiver.id },
        { senderId: receiver.id, receiverId: user.id },
      ],
    },
  });
  if (existing?.status === "ACCEPTED") throw new Error("You are already friends.");
  if (existing?.status === "PENDING") throw new Error("A friend request is already pending.");

  if (existing) {
    await prisma.friendship.update({
        where: { id: existing.id },
        data: { senderId: user.id, receiverId: receiver.id, status: "PENDING", createdAt: new Date() },
      });
  } else {
    await prisma.friendship.create({ data: { senderId: user.id, receiverId: receiver.id } });
  }

  await prisma.notification.create({
    data: {
      userId: receiver.id,
      title: "New friend request",
      message: `${user.name} would like to connect with you.`,
      href: "/friends",
    },
  });
  revalidatePath("/students");
  revalidatePath("/friends");
  redirect(`/students/${receiver.id}?requestSent=1`);
}

export async function respondFriendRequestAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can manage friend requests.");
  const parsed = z.object({
    requestId: z.string().min(1),
    status: z.enum(["ACCEPTED", "DECLINED"]),
  }).safeParse({ requestId: formData.get("requestId"), status: formData.get("status") });
  if (!parsed.success) throw new Error("Invalid friend request update.");

  const request = await prisma.friendship.findFirst({
    where: { id: parsed.data.requestId, receiverId: user.id, status: "PENDING" },
    select: { senderId: true },
  });
  if (!request) throw new Error("This friend request is no longer available.");
  const updated = await prisma.friendship.updateMany({
    where: { id: parsed.data.requestId, receiverId: user.id, status: "PENDING" },
    data: { status: parsed.data.status },
  });
  if (updated.count !== 1) throw new Error("This friend request was already handled.");
  await prisma.notification.create({
    data: {
      userId: request.senderId,
      title: parsed.data.status === "ACCEPTED" ? "Friend request accepted" : "Friend request declined",
      message: `${user.name} ${parsed.data.status === "ACCEPTED" ? "accepted" : "declined"} your friend request.`,
      href: "/friends",
    },
  });
  revalidatePath("/friends");
  redirect("/friends");
}

const groupSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(500),
  interest: z.string().trim().min(2).max(60),
});

export async function createStudentGroupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can create groups.");
  const parsed = groupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    interest: formData.get("interest"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid group details.");
  const group = await prisma.group.create({
    data: {
      ...parsed.data,
      mentor: "Student-led",
      ownerId: user.id,
      members: { create: { userId: user.id } },
    },
  });
  revalidatePath("/groups");
  redirect(`/groups/${group.id}`);
}

export async function joinStudentGroupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can join groups.");
  const groupId = z.string().min(1).parse(formData.get("groupId"));
  await prisma.groupMembership.createMany({
    data: { groupId, userId: user.id },
    skipDuplicates: true,
  });
  revalidatePath("/groups");
  revalidatePath(`/groups/${groupId}`);
}

export async function leaveStudentGroupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can leave groups.");
  const groupId = z.string().min(1).parse(formData.get("groupId"));
  await prisma.groupMembership.deleteMany({ where: { groupId, userId: user.id } });
  revalidatePath("/groups");
  revalidatePath(`/groups/${groupId}`);
}

export async function createGroupPostAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Only students can post in groups.");
  const parsed = z.object({
    groupId: z.string().min(1),
    content: z.string().trim().min(1).max(2000),
  }).safeParse({ groupId: formData.get("groupId"), content: formData.get("content") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid post.");
  const membership = await prisma.groupMembership.findUnique({
    where: { groupId_userId: { groupId: parsed.data.groupId, userId: user.id } },
    select: { id: true },
  });
  if (!membership) throw new Error("Join the group before posting.");
  await prisma.groupPost.create({
    data: { ...parsed.data, authorId: user.id },
  });
  revalidatePath(`/groups/${parsed.data.groupId}`);
  redirect(`/groups/${parsed.data.groupId}`);
}
