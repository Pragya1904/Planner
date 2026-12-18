/** The project palette for things the user adds; each has a class of the same name in the theme. */
export const COLOURS = ['sky', 'peach', 'lavender', 'sage', 'sand', 'blush'] as const;
export type Colour = (typeof COLOURS)[number];

/** A random colour among those used least, so that colours stay varied. */
export function pickColour(used: Colour[], random: () => number = Math.random): Colour {
  const counts = COLOURS.map((colour) => used.filter((other) => other === colour).length);
  const fewest = Math.min(...counts);
  const candidates = COLOURS.filter((_, index) => counts[index] === fewest);
  return candidates[Math.floor(random() * candidates.length)] ?? COLOURS[0];
}
