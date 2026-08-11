"use client";

import { useTransition } from "react";
import type { Reminder } from "@prisma/client";
import { deleteReminder, toggleReminder } from "@/actions/reminders";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ReminderRow({ reminder, habitName }: { reminder: Reminder; habitName: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
      <div>
        <p className="font-medium">
          {habitName} — {reminder.timeOfDay}
        </p>
        <p className="text-xs text-gray-500">
          {reminder.daysOfWeek.length === 7 ? "Every day" : reminder.daysOfWeek.map((d) => WEEKDAYS[d]).join(", ")}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            defaultChecked={reminder.enabled}
            disabled={isPending}
            onChange={(e) => startTransition(() => toggleReminder(reminder.id, e.target.checked))}
          />
          Enabled
        </label>
        <button
          disabled={isPending}
          onClick={() => startTransition(() => deleteReminder(reminder.id))}
          className="text-sm text-red-500 hover:underline disabled:opacity-60"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
