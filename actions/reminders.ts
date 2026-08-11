"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireUserId() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function createReminder(formData: FormData) {
  const userId = await requireUserId();
  const habitId = String(formData.get("habitId") || "") || null;
  const timeOfDay = String(formData.get("timeOfDay") || "09:00");
  const daysOfWeek = formData.getAll("daysOfWeek").map((d) => Number(d));

  if (habitId) {
    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
    if (!habit) throw new Error("Habit not found");
  }

  await prisma.reminder.create({
    data: {
      userId,
      habitId,
      timeOfDay,
      daysOfWeek: daysOfWeek.length ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
    },
  });

  revalidatePath("/settings/reminders");
}

export async function deleteReminder(reminderId: string) {
  const userId = await requireUserId();
  await prisma.reminder.deleteMany({ where: { id: reminderId, userId } });
  revalidatePath("/settings/reminders");
}

export async function toggleReminder(reminderId: string, enabled: boolean) {
  const userId = await requireUserId();
  await prisma.reminder.updateMany({ where: { id: reminderId, userId }, data: { enabled } });
  revalidatePath("/settings/reminders");
}
