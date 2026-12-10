export const BOOKING_TIME_ZONE = "Asia/Kolkata";

const INDIA_UTC_OFFSET_MINUTES = 330;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function getDateKeyInTimeZone(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BOOKING_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const match = DATE_PATTERN.exec(dateKey);
  if (!match) return "";

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + days));
  return date.toISOString().slice(0, 10);
}

export function getTimeInMinutes(time: string): number | null {
  const match = TIME_PATTERN.exec(time);
  if (!match) return null;

  return Number(match[1]) * 60 + Number(match[2]);
}

export function getBookingInstant(dateKey: string, time: string): Date | null {
  const dateMatch = DATE_PATTERN.exec(dateKey);
  const timeMatch = TIME_PATTERN.exec(time);
  if (!dateMatch || !timeMatch) return null;

  const [, year, month, day] = dateMatch;
  const [, hour, minute] = timeMatch;
  const yearNumber = Number(year);
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  const date = new Date(Date.UTC(yearNumber, monthNumber - 1, dayNumber));

  if (
    date.getUTCFullYear() !== yearNumber ||
    date.getUTCMonth() !== monthNumber - 1 ||
    date.getUTCDate() !== dayNumber
  ) {
    return null;
  }

  return new Date(
    Date.UTC(yearNumber, monthNumber - 1, dayNumber, Number(hour), Number(minute)) -
      INDIA_UTC_OFFSET_MINUTES * 60_000
  );
}

export function isBookingStartInFuture(
  dateKey: string,
  startTime: string,
  now: Date = new Date()
): boolean {
  const start = getBookingInstant(dateKey, startTime);
  return start !== null && start.getTime() > now.getTime();
}

export function getUpcomingTimeSlots(
  dateKey: string | null,
  slots: string[],
  now: Date = new Date()
): string[] {
  if (!dateKey) return [];
  return slots.filter((slot) => isBookingStartInFuture(dateKey, slot, now));
}
