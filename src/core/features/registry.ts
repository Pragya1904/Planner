import type { ComponentType } from 'react';

export interface Page {
  path: string;
  label: string;
  icon: string;
  component: ComponentType;
}

export interface Widget {
  id: string;
  order: number;
  component: ComponentType;
}

/** Everything a feature contributes to the app. */
export interface FeatureModule {
  id: string;
  order: number;
  pages?: Page[];
  widgets?: Widget[];
}

export interface FeatureRegistry {
  pages: Page[];
  widgets: Widget[];
}

function assertUnique(kind: string, values: string[]): void {
  const duplicate = values.find((value, index) => values.indexOf(value) !== index);
  if (duplicate !== undefined) throw new Error(`Duplicate ${kind}: ${duplicate}`);
}

export function createRegistry(features: FeatureModule[]): FeatureRegistry {
  const ordered = [...features].sort((a, b) => a.order - b.order);
  const pages = ordered.flatMap((feature) => feature.pages ?? []);
  const widgets = ordered
    .flatMap((feature) => feature.widgets ?? [])
    .sort((a, b) => a.order - b.order);

  assertUnique(
    'feature id',
    features.map((feature) => feature.id),
  );
  assertUnique(
    'page path',
    pages.map((page) => page.path),
  );
  assertUnique(
    'widget id',
    widgets.map((widget) => widget.id),
  );

  return { pages, widgets };
}
