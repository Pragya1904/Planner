import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
  });

  it('opens on Today and navigates to Settings', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Today' })).toBeDefined();

    fireEvent.click(screen.getByRole('link', { name: /Settings/ }));

    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeDefined();
  });

  it('remembers that the sidebar was collapsed', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    first.unmount();

    render(<App />);

    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('explains an unknown address', () => {
    window.location.hash = '#/nowhere';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeDefined();
  });
});
