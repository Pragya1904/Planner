import { describe, expect, it } from 'vitest';
import { applyChange, backfill, emptyActivity } from './activity';

const day = emptyActivity('2026-12-19');

describe('activity record', () => {
  it('adds XP once however often the same thing is ticked, and takes it back', () => {
    const ticked = applyChange(day, { set: { 'habit:a': 10 } });
    expect(applyChange(ticked, { set: { 'habit:a': 10 } })).toBe(ticked);
    expect(applyChange(ticked, { clear: ['habit:a'] }).entries).toEqual({});
  });

  it('keeps XP from things it is not told about, such as deleted habits', () => {
    const ticked = applyChange(day, { set: { 'habit:gone': 10 } });
    expect(applyChange(ticked, { clear: ['habit:other'] })).toBe(ticked);
  });

  it('keeps the longest streak of the day', () => {
    const long = applyChange(day, { streak: 7 });
    expect(applyChange(long, { streak: 2 }).streak).toBe(7);
  });

  it('backfills only what is missing, and is safe to run twice', () => {
    const change = { set: { 'habit:a': 10, water: 10 }, habits: { done: 1, due: 2 } };
    const first = backfill({ ...day, entries: { water: 99 } }, change);

    expect(first.entries).toEqual({ 'habit:a': 10, water: 99 });
    expect(first.habits).toEqual({ done: 1, due: 2 });
    expect(backfill(first, { ...change, habits: { done: 0, due: 9 } })).toBe(first);
  });
});
