import { expect, it } from 'vitest';
import { registry } from './features';

it('puts every dashboard feature on Today, scenery first', () => {
  expect(registry.widgets.map((widget) => widget.id)).toEqual([
    'scenery',
    'habits',
    'water',
    'timeline',
    'sleep',
    'mood',
    'breathing',
    'steps',
    'todos',
    'forest',
    'consistency',
  ]);
  expect(registry.quickAdds.map((option) => option.id)).toEqual(['habit', 'todo', 'event']);
});
