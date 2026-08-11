import Link from "next/link";
import type { Habit } from "@prisma/client";
import type { Streak } from "@/lib/streaks";
import CheckInButton from "./CheckInButton";

export default function HabitCard({
  habit,
  streak,
  doneToday,
  today,
}: {
  habit: Habit;
  streak: Streak;
  doneToday: boolean;
  today: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <Link href={`/habits/${habit.id}`} className="font-medium hover:underline">
          {habit.name}
        </Link>
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: habit.color }} />
      </div>
      {habit.description && <p className="mt-1 text-sm text-gray-500">{habit.description}</p>}
      <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
        <span>🔥 {streak.current} day streak</span>
        <span>Best: {streak.longest}</span>
      </div>
      <div className="mt-4">
        <CheckInButton habitId={habit.id} dateKey={today} initialDone={doneToday} />
      </div>
    </div>
  );
}
