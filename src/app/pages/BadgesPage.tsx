import { Link } from 'react-router-dom';

import { TEAMS } from '../../core/model.ts';
import { BADGES } from '../../core/rewards.ts';
import { IconBack } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function BadgesPage() {
  const { doc, progress } = useStore();
  return (
    <main className="badges-page">
      <header className="start-head">
        <Link to="/" className="round-button" aria-label="Zurück"><IconBack /></Link>
        <h1>Abzeichen</h1>
      </header>
      <ul className="badge-list">
        {BADGES.map((badge) => (
          <li key={badge.id} className={TEAMS.some((t) => progress[t].badges[badge.id]) ? '' : 'locked'}>
            <span className="badge-icon">{badge.icon}</span>
            <div>
              <strong>{badge.name}</strong>
              <p>{badge.description}</p>
              <div className="owners">
                {TEAMS.filter((t) => progress[t].badges[badge.id]).map((t) => (
                  <span key={t} className="owner" data-team={t}>{doc.teams[t]} ×{progress[t].badges[badge.id]}</span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
