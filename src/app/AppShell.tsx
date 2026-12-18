import { Suspense, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes } from 'react-router';
import { useRegistry } from '@core/features/RegistryContext';

import { QuickAdd } from './QuickAdd';

const STORAGE_KEY = 'planner.sidebarCollapsed';

export function AppShell({ footer }: { footer?: ReactNode }) {
  const { pages, sidebar } = useRegistry();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };

  return (
    <div className={collapsed ? 'shell shell--collapsed' : 'shell'}>
      <aside className="sidebar">
        <button
          type="button"
          className="sidebar__toggle"
          aria-expanded={!collapsed}
          onClick={toggle}
        >
          <span aria-hidden="true">{collapsed ? '»' : '«'}</span>
          <span className="visually-hidden">Toggle sidebar</span>
        </button>
        <QuickAdd />
        <nav aria-label="Main">
          {pages.map((page) => (
            <NavLink key={page.path} to={page.path} end className="nav-link" title={page.label}>
              <span className="nav-link__icon">
                <page.icon />
              </span>
              <span className="nav-link__label">{page.label}</span>
            </NavLink>
          ))}
        </nav>
        <Suspense fallback={null}>
          {sidebar.map((Status, index) => (
            <Status key={index} />
          ))}
        </Suspense>
        {footer}
      </aside>
      <main className="content">
        <Suspense fallback={<p>Loading…</p>}>
          <Routes>
            {pages.map(({ path, component: PageComponent }) => (
              <Route key={path} path={path} element={<PageComponent />} />
            ))}
            <Route path="*" element={<h1>Page not found</h1>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
