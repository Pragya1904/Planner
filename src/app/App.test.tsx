import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Services } from '@core/services';
import { InMemoryAuth } from '@infrastructure/memory/InMemoryAuth';
import { InMemoryRepository } from '@infrastructure/memory/InMemoryRepository';
import { App } from './App';

const services = (overrides: Partial<Services> = {}): Services => ({
  auth: new InMemoryAuth({ id: 'uid-1', name: 'Sam' }),
  hasAccess: async () => true,
  repositories: () => new InMemoryRepository(),
  fetchFeed: null,
  ...overrides,
});

const click = async (name: string | RegExp, role = 'button') =>
  fireEvent.click(await screen.findByRole(role, { name }));
const heading = (name: string) => screen.findByRole('heading', { name });

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
  });

  it('asks for sign-in, then opens Today and navigates to Settings', async () => {
    render(<App services={services()} />);
    await click('Sign in with Google');
    expect(await heading('Today')).toBeDefined();

    await click(/Settings/, 'link');

    expect(await heading('Settings')).toBeDefined();
  });

  it('returns to the sign-in screen after signing out', async () => {
    render(<App services={services()} />);
    await click('Sign in with Google');

    await click('Sign out');

    expect(await screen.findByRole('button', { name: 'Sign in with Google' })).toBeDefined();
  });

  it('shows the user ID when the account is not allowlisted, and can check again', async () => {
    let allowed = false;
    render(<App services={services({ hasAccess: async () => allowed })} />);
    await click('Sign in with Google');
    expect((await screen.findByTestId('user-id')).textContent).toBe('uid-1');

    allowed = true;
    await click('Check again');

    expect(await heading('Today')).toBeDefined();
  });

  it('offers a retry when the database cannot be reached', async () => {
    const hasAccess = async () => Promise.reject(new Error('unavailable'));
    render(<App services={services({ hasAccess })} />);

    await click('Sign in with Google');

    expect(await heading('Could not connect')).toBeDefined();
  });

  it('reports a failed sign-in', async () => {
    const auth = new InMemoryAuth({ id: 'uid-1', name: 'Sam' });
    auth.signIn = async () => Promise.reject(new Error('Popup blocked'));
    render(<App services={services({ auth })} />);

    await click('Sign in with Google');

    expect((await screen.findByRole('alert')).textContent).toBe('Popup blocked');
  });

  it('remembers that the sidebar was collapsed', async () => {
    const first = render(<App services={services()} />);
    await click('Sign in with Google');
    await click('Toggle sidebar');
    first.unmount();

    render(<App services={services()} />);
    await click('Sign in with Google');

    const toggle = await screen.findByRole('button', { name: 'Toggle sidebar' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('explains an unknown address', async () => {
    window.location.hash = '#/nowhere';
    render(<App services={services()} />);

    await click('Sign in with Google');

    expect(await heading('Page not found')).toBeDefined();
  });

  it('says so when Firebase is not configured', () => {
    render(<App services={null} />);
    expect(screen.getByText('Firebase is not configured for this build.')).toBeDefined();
  });
});
