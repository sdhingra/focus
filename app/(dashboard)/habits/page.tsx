import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeStreaks } from "@/lib/streaks";
import { dateKeyOf, todayKey } from "@/lib/dates";
import HabitCard from "@/components/HabitCard";
import NewHabitForm from "@/components/NewHabitForm";

export default async function HabitsPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const habits = await prisma.habit.findMany({
    where: { userId, archivedAt: null },
    include: { logs: true },
    orderBy: { createdAt: "asc" },
  });

  const today = todayKey();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Your Habits</h1>
      <NewHabitForm />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((habit) => {
          const streak = computeStreaks(habit.logs, habit.frequencyDays.length ? habit.frequencyDays : null);
          const doneToday = habit.logs.some((l) => dateKeyOf(l.date) === today && l.completed);
          return <HabitCard key={habit.id} habit={habit} streak={streak} doneToday={doneToday} today={today} />;
        })}
        {habits.length === 0 && <p className="text-gray-500">No habits yet — add your first one above.</p>}
      </div>
    </div>
  );
}
