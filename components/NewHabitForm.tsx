"use client";

import { useRef } from "react";
import { createHabit } from "@/actions/habits";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function NewHabitForm() {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await createHabit(formData);
        formRef.current?.reset();
      }}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-gray-300 p-4"
    >
      <div>
        <label className="block text-xs text-gray-500">Habit name</label>
        <input
          name="name"
          required
          className="rounded-md border border-gray-300 px-3 py-2"
          placeholder="Read 20 minutes"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500">Color</label>
        <input name="color" type="color" defaultValue="#6366f1" className="h-10 w-14 rounded-md border border-gray-300" />
      </div>
      <div>
        <label className="block text-xs text-gray-500">Days (blank = daily)</label>
        <div className="flex gap-1">
          {WEEKDAYS.map((d, i) => (
            <label key={d} className="flex flex-col items-center text-xs text-gray-500">
              {d[0]}
              <input type="checkbox" name="frequencyDays" value={i} />
            </label>
          ))}
        </div>
      </div>
      <button
        type="submit"
        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Add habit
      </button>
    </form>
  );
}
