import { expect, it } from 'vitest';
import { registry } from './features';

it('puts every dashboard feature on Today, scenery first', () => {
  expect(registry.widgets.map((widget) => widget.id)).toEqual([
    'scenery',
    'habits',
    'water',
    'mood',
    'steps',
    'todos',
    'forest',
    'consistency',
    'sleep',
    'breathing',
  ]);
  expect(registry.quickAdds.map((option) => option.id)).toEqual(['habit', 'todo']);
});
