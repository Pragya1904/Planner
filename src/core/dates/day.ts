/** A calendar day in the user's local time, written YYYY-MM-DD. Strings sort in date order. */
export type DayKey = string;

const MS_PER_DAY = 86_400_000;
const pad = (value: number) => String(value).padStart(2, '0');

export const toDayKey = (date: Date): DayKey =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Day arithmetic is done in UTC so that daylight saving never adds or drops a day. */
function toUtc(day: DayKey): number {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date);
}

const fromUtc = (time: number): DayKey => new Date(time).toISOString().slice(0, 10);

export const addDays = (day: DayKey, count: number): DayKey =>
  fromUtc(toUtc(day) + count * MS_PER_DAY);

export const daysBetween = (from: DayKey, to: DayKey): number =>
  Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);

/** 0 is Monday, 6 is Sunday. */
export const weekday = (day: DayKey): number => (new Date(toUtc(day)).getUTCDay() + 6) % 7;

export const startOfWeek = (day: DayKey): DayKey => addDays(day, -weekday(day));

export const dayOfMonth = (day: DayKey): number => Number(day.slice(8, 10));

export const monthsBetween = (from: DayKey, to: DayKey): number =>
  (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 +
  (Number(to.slice(5, 7)) - Number(from.slice(5, 7)));

export const daysInMonth = (day: DayKey): number =>
  new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0)).getUTCDate();
