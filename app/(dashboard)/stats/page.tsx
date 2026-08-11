import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays, dateKeyOf, todayKey, weekdayOf } from "@/lib/dates";
import TrendChart from "@/components/TrendChart";
import Heatmap from "@/components/Heatmap";

export default async function StatsPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const habits = await prisma.habit.findMany({
    where: { userId, archivedAt: null },
    include: { logs: true },
  });

  const today = todayKey();
  const start = addDays(today, -83);

  const dayStats: Record<string, { completed: number; scheduled: number }> = {};
  for (let key = start; key <= today; key = addDays(key, 1)) {
    dayStats[key] = { completed: 0, scheduled: 0 };
  }

  for (const habit of habits) {
    const freq = habit.frequencyDays.length ? habit.frequencyDays : null;
    const logsByDate = new Map(habit.logs.map((l) => [dateKeyOf(l.date), l.completed]));
    for (let key = start; key <= today; key = addDays(key, 1)) {
      const scheduled = !freq || freq.includes(weekdayOf(key));
      if (!scheduled) continue;
      dayStats[key].scheduled += 1;
      if (logsByDate.get(key)) dayStats[key].completed += 1;
    }
  }

  const cells = Object.entries(dayStats).map(([date, s]) => ({
    date,
    rate: s.scheduled ? s.completed / s.scheduled : 0,
  }));

  const trend = cells.slice(-30).map((c) => ({ date: c.date.slice(5), rate: Math.round(c.rate * 100) }));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Stats</h1>
      {habits.length === 0 ? (
        <p className="text-gray-500">Add some habits to see stats here.</p>
      ) : (
        <>
          <section>
            <h2 className="mb-2 text-sm font-medium text-gray-600">Last 30 days completion rate</h2>
            <TrendChart data={trend} />
          </section>
          <section>
            <h2 className="mb-2 text-sm font-medium text-gray-600">Last 12 weeks</h2>
            <Heatmap cells={cells} />
          </section>
        </>
      )}
    </div>
  );
}
