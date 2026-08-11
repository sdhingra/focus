"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { keyToDate } from "@/lib/dates";

async function requireUserId() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function createHabit(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Habit name is required");

  const description = String(formData.get("description") || "").trim() || null;
  const color = String(formData.get("color") || "#6366f1");
  const frequencyDays = formData.getAll("frequencyDays").map((d) => Number(d));

  await prisma.habit.create({
    data: { userId, name, description, color, frequencyDays },
  });

  revalidatePath("/habits");
}

export async function archiveHabit(habitId: string) {
  const userId = await requireUserId();
  await prisma.habit.updateMany({
    where: { id: habitId, userId },
    data: { archivedAt: new Date() },
  });
  revalidatePath("/habits");
}

export async function setCheckIn(habitId: string, dateKey: string, completed: boolean) {
  const userId = await requireUserId();
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) throw new Error("Habit not found");

  const date = keyToDate(dateKey);

  await prisma.habitLog.upsert({
    where: { habitId_date: { habitId, date } },
    update: { completed },
    create: { habitId, date, completed },
  });

  revalidatePath("/habits");
  revalidatePath(`/habits/${habitId}`);
  revalidatePath("/stats");
}
