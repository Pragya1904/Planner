import { TROPHIES } from './trophies';
import { useTrophies } from './useTrophies';
import './gamification.css';

export default function TrophiesPage() {
  const { ready, unlocked } = useTrophies();
  if (!ready) return <p>Loading trophies…</p>;

  return (
    <>
      <h1>Trophies</h1>
      <p>
        {unlocked.length} of {TROPHIES.length} unlocked
      </p>
      <ul className="trophies">
        {TROPHIES.map((trophy) => {
          const found = unlocked.find((item) => item.id === trophy.id);
          return (
            <li key={trophy.id} className={found ? 'trophy' : 'trophy trophy--locked'}>
              <span aria-hidden="true">{found ? '🏆' : '🔒'}</span>
              <strong>{trophy.title}</strong>
              <span>{trophy.description}</span>
              <small>{found ? `Unlocked ${found.unlockedOn}` : 'Locked'}</small>
            </li>
          );
        })}
      </ul>
    </>
  );
}
