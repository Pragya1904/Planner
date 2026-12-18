import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const todosFeature: FeatureModule = {
  id: 'todos',
  order: 30,
  widgets: [{ id: 'todos', order: 30, size: 'wide', component: lazy(() => import('./TodosCard')) }],
  quickAdds: [{ id: 'todo', label: 'To-do', component: lazy(() => import('./QuickAddTodo')) }],
};
