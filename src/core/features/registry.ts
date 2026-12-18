import type { ComponentType } from 'react';
import type { AgendaSource } from '../agenda/agenda';

export interface Page {
  path: string;
  label: string;
  icon: ComponentType;
  component: ComponentType;
}

export interface Widget {
  id: string;
  order: number;
  /** A banner spans the whole width without a card around it; wide cards take two columns, tall ones two rows,
   * and compact ones stay small. */
  size?: 'banner' | 'wide' | 'tall' | 'compact';
  component: ComponentType;
}

export interface QuickAddForm {
  id: string;
  label: string;
  component: ComponentType<{ onDone: () => void }>;
}

/** Everything a feature contributes to the app. */
export interface FeatureModule {
  id: string;
  order: number;
  pages?: Page[];
  widgets?: Widget[];
  quickAdds?: QuickAddForm[];
  /** A small status shown at the foot of the sidebar. */
  sidebar?: ComponentType;
  /** Timed items for the calendar and day timeline. */
  agenda?: AgendaSource;
}

export interface FeatureRegistry {
  pages: Page[];
  widgets: Widget[];
  quickAdds: QuickAddForm[];
  sidebar: ComponentType[];
  agenda: AgendaSource[];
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

  const quickAdds = ordered.flatMap((feature) => feature.quickAdds ?? []);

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

  const sidebar = ordered.flatMap((feature) => feature.sidebar ?? []);

  const agenda = ordered.flatMap((feature) => feature.agenda ?? []);

  return { pages, widgets, quickAdds, sidebar, agenda };
}
