import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeStreaks } from "@/lib/streaks";
import { addDays, dateKeyOf, todayKey } from "@/lib/dates";
import CalendarGrid from "@/components/CalendarGrid";

export default async function HabitDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const habit = await prisma.habit.findFirst({
    where: { id: params.id, userId },
    include: { logs: true },
  });
  if (!habit) notFound();

  const streak = computeStreaks(habit.logs, habit.frequencyDays.length ? habit.frequencyDays : null);

  const today = todayKey();
  const days: string[] = [];
  for (let key = addDays(today, -55); key <= today; key = addDays(key, 1)) {
    days.push(key);
  }

  const completedMap: Record<string, boolean> = {};
  habit.logs.forEach((l) => {
    completedMap[dateKeyOf(l.date)] = l.completed;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{habit.name}</h1>
        {habit.description && <p className="text-gray-500">{habit.description}</p>}
      </div>
      <div className="flex gap-6 text-sm text-gray-600">
        <span>🔥 Current streak: {streak.current}</span>
        <span>🏆 Longest streak: {streak.longest}</span>
      </div>
      <div>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Last 8 weeks</h2>
        <CalendarGrid habitId={habit.id} days={days} completedMap={completedMap} />
      </div>
    </div>
  );
}
