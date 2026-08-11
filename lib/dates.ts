// All dates in this app are handled as UTC-normalized "yyyy-mm-dd" keys so that
// a check-in for a given calendar day is unambiguous regardless of server timezone.

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dateKeyOf(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function keyToDate(key: string): Date {
  return new Date(key + "T00:00:00.000Z");
}

export function addDays(key: string, delta: number): string {
  const d = keyToDate(key);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday .. 6 = Saturday */
export function weekdayOf(key: string): number {
  return keyToDate(key).getUTCDay();
}
