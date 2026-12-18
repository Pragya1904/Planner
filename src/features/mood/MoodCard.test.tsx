import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import MoodCard from './MoodCard';

describe('mood', () => {
  it('keeps one check-in per day and earns XP for the mood', async () => {
    const stored = renderWithData(<MoodCard />);

    fireEvent.click(await screen.findByRole('radio', { name: 'Low' }));
    fireEvent.change(screen.getByRole('slider', { name: /Energy/ }), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Great' }));

    expect(await stored('moodDays')).toMatchObject([{ mood: 5, energy: 70 }]);
    expect(await stored('moodDays')).toHaveLength(1);
    await waitFor(async () =>
      expect(await stored('activity')).toMatchObject([{ entries: { mood: 5 } }]),
    );
  });

  it('does not count energy alone as a check-in', async () => {
    const stored = renderWithData(<MoodCard />);

    fireEvent.change(await screen.findByRole('slider', { name: /Energy/ }), {
      target: { value: '20' },
    });

    expect(screen.getByText('20%')).toBeDefined();
    expect((await stored('activity')).flatMap((day) => Object.keys(day))).not.toContain('mood');
  });
});
