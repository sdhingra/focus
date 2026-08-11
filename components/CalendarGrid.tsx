"use client";

import { useTransition } from "react";
import { setCheckIn } from "@/actions/habits";

export default function CalendarGrid({
  habitId,
  days,
  completedMap,
}: {
  habitId: string;
  days: string[];
  completedMap: Record<string, boolean>;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const done = !!completedMap[day];
        return (
          <button
            key={day}
            disabled={isPending}
            title={day}
            onClick={() => startTransition(() => setCheckIn(habitId, day, !done))}
            className={`h-6 w-6 rounded transition disabled:opacity-60 ${
              done ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-100 hover:bg-gray-200"
            }`}
          />
        );
      })}
    </div>
  );
}
