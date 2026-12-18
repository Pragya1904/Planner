// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/shared/theme.css', 'utf8');
const colour = (name: string) => new RegExp(`--${name}: (#[0-9a-f]{6})`).exec(css)![1]!;

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: string, b: string) => {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('text contrast meets WCAG AA', () => {
  it.each(['cream', 'card', 'sky', 'peach', 'lavender', 'sage', 'sand', 'blush'])(
    'ink on %s',
    (background) => {
      expect(contrast(colour('ink'), colour(background))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('light text on the night sky', () => {
    expect(contrast(colour('card'), colour('night'))).toBeGreaterThanOrEqual(4.5);
  });
});
