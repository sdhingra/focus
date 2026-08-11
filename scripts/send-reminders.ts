import { PrismaClient } from "@prisma/client";
import { sendMail } from "../lib/mailer";
import { dateKeyOf, keyToDate } from "../lib/dates";

const prisma = new PrismaClient();

function nowPartsInTimezone(timezone: string) {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  });
  const parts = fmt.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  // Some locales render midnight as "24:xx" with hour12: false.
  const hour = get("hour") === "24" ? "00" : get("hour");

  return {
    hhmm: `${hour}:${get("minute")}`,
    weekday: weekdayMap[get("weekday")] ?? 0,
  };
}

export async function runReminderSweep() {
  const reminders = await prisma.reminder.findMany({
    where: { enabled: true },
    include: { user: true, habit: true },
  });

  let sent = 0;

  for (const reminder of reminders) {
    const { hhmm, weekday } = nowPartsInTimezone(reminder.user.timezone);
    if (hhmm !== reminder.timeOfDay) continue;
    if (!reminder.daysOfWeek.includes(weekday)) continue;

    const today = dateKeyOf(new Date());
    const habits = reminder.habitId
      ? await prisma.habit.findMany({ where: { id: reminder.habitId, archivedAt: null } })
      : await prisma.habit.findMany({ where: { userId: reminder.userId, archivedAt: null } });

    const pending: string[] = [];
    for (const habit of habits) {
      const log = await prisma.habitLog.findUnique({
        where: { habitId_date: { habitId: habit.id, date: keyToDate(today) } },
      });
      if (!log?.completed) pending.push(habit.name);
    }

    if (pending.length === 0) continue;

    await sendMail(reminder.user.email, "Focus — habit reminder", `Don't forget today:\n\n${pending.map((n) => `- ${n}`).join("\n")}`);
    sent += 1;
  }

  return sent;
}

if (require.main === module) {
  runReminderSweep()
    .then((sent) => {
      console.log(`[send-reminders] sent ${sent} email(s)`);
      return prisma.$disconnect();
    })
    .catch(async (err) => {
      console.error(err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
