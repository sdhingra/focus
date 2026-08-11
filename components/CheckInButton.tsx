"use client";

import { useTransition } from "react";
import { setCheckIn } from "@/actions/habits";

export default function CheckInButton({
  habitId,
  dateKey,
  initialDone,
}: {
  habitId: string;
  dateKey: string;
  initialDone: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          setCheckIn(habitId, dateKey, !initialDone);
        })
      }
      className={`rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
        initialDone ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
    >
      {initialDone ? "Done today ✓" : "Mark done"}
    </button>
  );
}
