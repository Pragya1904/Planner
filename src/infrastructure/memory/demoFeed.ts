import type { FetchFeed } from '@core/calendar/feed';

/** A small made-up calendar with events today, for trying the app without any network. */
export const demoFeed: FetchFeed = async () => {
  const day = new Date();
  const today = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'X-WR-CALNAME:Demo work calendar',
    'BEGIN:VEVENT',
    'UID:review',
    'SUMMARY:Design review',
    `DTSTART:${today}T140000`,
    `DTEND:${today}T150000`,
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:birthday',
    "SUMMARY:Sofia's birthday",
    `DTSTART;VALUE=DATE:${today}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
};
