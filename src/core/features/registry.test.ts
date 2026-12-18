import { describe, expect, it } from 'vitest';
import { createRegistry } from './registry';

const Empty = () => null;
const page = (path: string) => ({ path, label: path, icon: Empty, component: Empty });

describe('createRegistry', () => {
  it('orders pages by feature and widgets by their own order', () => {
    const registry = createRegistry([
      {
        id: 'b',
        order: 2,
        pages: [page('/b')],
        widgets: [{ id: 'w1', order: 1, component: Empty }],
      },
      {
        id: 'a',
        order: 1,
        pages: [page('/a')],
        widgets: [{ id: 'w2', order: 2, component: Empty }],
      },
    ]);

    expect(registry.pages.map((p) => p.path)).toEqual(['/a', '/b']);
    expect(registry.widgets.map((w) => w.id)).toEqual(['w1', 'w2']);
  });

  it('accepts features with nothing to add', () => {
    expect(createRegistry([{ id: 'a', order: 1 }])).toEqual({
      pages: [],
      widgets: [],
      quickAdds: [],
      sidebar: [],
      agenda: [],
    });
  });

  it.each([
    [
      'feature id',
      [
        { id: 'a', order: 1 },
        { id: 'a', order: 2 },
      ],
    ],
    [
      'page path',
      [
        { id: 'a', order: 1, pages: [page('/x')] },
        { id: 'b', order: 2, pages: [page('/x')] },
      ],
    ],
    [
      'widget id',
      [
        {
          id: 'a',
          order: 1,
          widgets: [
            { id: 'w', order: 1, component: Empty },
            { id: 'w', order: 2, component: Empty },
          ],
        },
      ],
    ],
  ])('rejects a duplicate %s', (kind, features) => {
    expect(() => createRegistry(features)).toThrow(`Duplicate ${kind}`);
  });
});
