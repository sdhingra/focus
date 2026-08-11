import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createReminder } from "@/actions/reminders";
import ReminderRow from "@/components/ReminderRow";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function RemindersPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [reminders, habits, user] = await Promise.all([
    prisma.reminder.findMany({ where: { userId }, include: { habit: true }, orderBy: { createdAt: "desc" } }),
    prisma.habit.findMany({ where: { userId, archivedAt: null } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reminders</h1>
      <p className="text-sm text-gray-500">
        Times are interpreted in your account timezone ({user?.timezone ?? "UTC"}).
      </p>

      <form
        action={createReminder}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-gray-300 p-4"
      >
        <div>
          <label className="block text-xs text-gray-500">Habit (blank = all habits)</label>
          <select name="habitId" className="rounded-md border border-gray-300 px-3 py-2">
            <option value="">All habits</option>
            {habits.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500">Time</label>
          <input
            type="time"
            name="timeOfDay"
            defaultValue="09:00"
            required
            className="rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Days (blank = every day)</label>
          <div className="flex gap-1">
            {WEEKDAYS.map((d, i) => (
              <label key={d} className="flex flex-col items-center text-xs text-gray-500">
                {d[0]}
                <input type="checkbox" name="daysOfWeek" value={i} />
              </label>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Add reminder
        </button>
      </form>

      <div className="space-y-2">
        {reminders.map((r) => (
          <ReminderRow key={r.id} reminder={r} habitName={r.habit?.name ?? "All habits"} />
        ))}
        {reminders.length === 0 && <p className="text-gray-500">No reminders set yet.</p>}
      </div>
    </div>
  );
}
