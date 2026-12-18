import { useEffect, useState, type ReactNode } from 'react';
import type { User } from '@core/auth/AuthService';
import type { Services } from '@core/services';

type State =
  { status: 'loading' | 'signedOut' } | { status: 'ready' | 'denied' | 'failed'; user: User };

interface Props {
  services: Services;
  children: (user: User) => ReactNode;
}

export function AuthGate({ services: { auth, hasAccess }, children }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [signInError, setSignInError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let latest = 0;
    const unsubscribe = auth.onChange((user) => {
      const request = ++latest;
      if (!user) {
        setState({ status: 'signedOut' });
        return;
      }
      setState({ status: 'loading' });
      hasAccess(user.id).then(
        (allowed) => {
          if (request === latest) setState({ status: allowed ? 'ready' : 'denied', user });
        },
        () => {
          if (request === latest) setState({ status: 'failed', user });
        },
      );
    });
    return () => {
      latest = -1;
      unsubscribe();
    };
  }, [auth, hasAccess, attempt]);

  const signIn = () => {
    setSignInError('');
    auth.signIn().catch((error: Error) => setSignInError(error.message));
  };
  const signOut = <button onClick={() => void auth.signOut()}>Sign out</button>;

  switch (state.status) {
    case 'ready':
      return children(state.user);
    case 'loading':
      return <Screen title="Planner">Loading…</Screen>;
    case 'signedOut':
      return (
        <Screen title="Planner">
          <button onClick={signIn}>Sign in with Google</button>
          {signInError && <p role="alert">{signInError}</p>}
        </Screen>
      );
    case 'denied':
      return (
        <Screen title="No access yet">
          <p>This planner is private. To allow this account, add this ID to the allowlist:</p>
          <p>
            <code data-testid="user-id">{state.user.id}</code>
          </p>
          <button onClick={() => setAttempt(attempt + 1)}>Check again</button> {signOut}
        </Screen>
      );
    case 'failed':
      return (
        <Screen title="Could not connect">
          <p>Check your connection and that the database has been created.</p>
          <button onClick={() => setAttempt(attempt + 1)}>Try again</button> {signOut}
        </Screen>
      );
  }
}

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="screen">
      <div className="panel">
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
