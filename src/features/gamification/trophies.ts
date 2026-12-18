import type { ActivityDay } from '@core/activity/activity';
import type { DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';
import { levelOf, totalXp } from './level';

export interface Stats {
  level: number;
  habitsDone: number;
  todosDone: number;
  waterDays: number;
  perfectDays: number;
  bestStreak: number;
}

export function statsOf(days: ActivityDay[]): Stats {
  const sources = days.flatMap((day) => Object.keys(day.entries));
  const count = (test: (source: string) => boolean) => sources.filter(test).length;

  return {
    level: levelOf(totalXp(days)).level,
    habitsDone: count((source) => source.startsWith('habit:')),
    todosDone: count((source) => source.startsWith('todo:')),
    waterDays: count((source) => source === 'water'),
    perfectDays: count((source) => source === 'bonus'),
    bestStreak: Math.max(0, ...days.map((day) => day.streak ?? 0)),
  };
}

/** A trophy is a definition: add one here and it appears everywhere. */
export interface Trophy {
  id: string;
  title: string;
  description: string;
  earned: (stats: Stats) => boolean;
}

const atLeast = (stat: keyof Stats, goal: number) => (stats: Stats) => stats[stat] >= goal;

export const TROPHIES: Trophy[] = [
  {
    id: 'first-habit',
    title: 'First bloom',
    description: 'Complete a habit',
    earned: atLeast('habitsDone', 1),
  },
  {
    id: 'habits-100',
    title: 'Meadow keeper',
    description: 'Complete habits 100 times',
    earned: atLeast('habitsDone', 100),
  },
  {
    id: 'streak-7',
    title: 'A good week',
    description: 'Reach a streak of 7',
    earned: atLeast('bestStreak', 7),
  },
  {
    id: 'streak-30',
    title: 'Deep roots',
    description: 'Reach a streak of 30',
    earned: atLeast('bestStreak', 30),
  },
  {
    id: 'perfect-1',
    title: 'Full bloom',
    description: 'Complete every habit in a day',
    earned: atLeast('perfectDays', 1),
  },
  {
    id: 'perfect-7',
    title: 'Seven sunny days',
    description: 'Have 7 days with every habit done',
    earned: atLeast('perfectDays', 7),
  },
  {
    id: 'water-7',
    title: 'Well watered',
    description: 'Reach your water target on 7 days',
    earned: atLeast('waterDays', 7),
  },
  {
    id: 'todos-25',
    title: 'List clearer',
    description: 'Finish 25 to-dos',
    earned: atLeast('todosDone', 25),
  },
  { id: 'level-5', title: 'Young tree', description: 'Reach level 5', earned: atLeast('level', 5) },
  {
    id: 'level-10',
    title: 'A whole forest',
    description: 'Reach level 10',
    earned: atLeast('level', 10),
  },
];

/** Once unlocked a trophy is stored, so it stays even if the numbers later drop. */
export interface Unlocked extends Entity {
  unlockedOn: DayKey;
}

export const newlyEarned = (days: ActivityDay[], unlocked: Unlocked[]): Trophy[] => {
  const stats = statsOf(days);
  return TROPHIES.filter(
    (trophy) => !unlocked.some((item) => item.id === trophy.id) && trophy.earned(stats),
  );
};
