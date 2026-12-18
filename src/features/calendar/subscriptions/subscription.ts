import type { FeedProblem } from '@core/calendar/feed';
import type { Colour } from '@core/colours';
import type { Entity } from '@core/data/Repository';

export const MAX_CALENDARS = 10;

export interface Subscription extends Entity {
  name: string;
  /** Private: anyone with it can read the calendar. */
  url: string;
  colour: Colour;
  hidden?: boolean;
  createdAt: number;
}

/** Calendar apps often hand out webcal links, which are https underneath. */
export const tidyUrl = (text: string): string => text.trim().replace(/^webcals?:\/\//i, 'https://');

export const PROBLEMS: Record<FeedProblem, string> = {
  'signed-out': 'Your sign-in has expired. Sign out and in again.',
  'not-allowed': 'This account is not allowed to sync calendars.',
  'bad-link': 'That is not a public https calendar link.',
  unreachable: 'The calendar could not be reached. The link may be wrong or no longer shared.',
  'not-a-calendar': 'That link is not a calendar file. Use the iCal (.ics) address.',
  'too-large': 'That calendar is too large (over 5 MB).',
};
