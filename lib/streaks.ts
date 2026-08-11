import { addDays, dateKeyOf, todayKey, weekdayOf } from "./dates";

type LogLike = { date: Date; completed: boolean };

export type Streak = { current: number; longest: number };

/**
 * Computes streaks from a habit's check-in logs.
 *
 * frequencyDays: weekdays (0=Sun..6=Sat) the habit is scheduled on, or null for daily.
 * Only "expected" days count towards or break a streak — a habit scheduled for
 * Mon/Wed/Fri isn't penalized for a gap on Tuesday.
 *
 * The current streak tolerates today being unfinished (so it doesn't drop to zero
 * the moment the clock rolls over) but still requires yesterday's expected day, etc.
 */
export function computeStreaks(logs: LogLike[], frequencyDays: number[] | null): Streak {
  const completed = new Set(logs.filter((l) => l.completed).map((l) => dateKeyOf(l.date)));

  if (completed.size === 0) return { current: 0, longest: 0 };

  const isExpected = (key: string) => !frequencyDays || frequencyDays.length === 0 || frequencyDays.includes(weekdayOf(key));

  const dates = Array.from(completed).sort();
  const earliest = dates[0];
  const today = todayKey();

  let longest = 0;
  let run = 0;
  for (let key = earliest; key <= today; key = addDays(key, 1)) {
    if (!isExpected(key)) continue;
    if (completed.has(key)) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  let current = 0;
  let cursor = today;
  if (isExpected(cursor) && !completed.has(cursor)) {
    cursor = addDays(cursor, -1);
  }
  while (cursor >= earliest) {
    if (!isExpected(cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }
    if (completed.has(cursor)) {
      current += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return { current, longest };
}
