/** Times of day are written HH:MM, as time inputs give them, and compare as text. */
export const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const toTime = (minutes: number): string => {
  const within = Math.min(24 * 60 - 1, Math.max(0, Math.round(minutes)));
  return `${String(Math.floor(within / 60)).padStart(2, '0')}:${String(within % 60).padStart(2, '0')}`;
};

export const timeOf = (date: Date): string => toTime(date.getHours() * 60 + date.getMinutes());
