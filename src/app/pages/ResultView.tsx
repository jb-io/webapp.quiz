import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { failsOf, scoresOf, teamsIn, winnerOf } from '../../core/game.ts';
import { badgesFor, levelOf } from '../../core/rewards.ts';
import type { Game } from '../../core/types.ts';
import Confetti from '../components/Confetti.tsx';
import { play } from '../components/sound.ts';
import { useStore } from '../state/StateProvider.tsx';

export default function ResultView({ game }: { game: Game }) {
  const { doc, progress, previousProgress, startGame, closeGame } = useStore();
  const navigate = useNavigate();
  const scores = scoresOf(game);
  const winner = winnerOf(game);
  const best = Math.max(...Object.values(scores), 1);

  useEffect(() => { play('fanfare', game.settings.sound); }, [game]);

  return (
    <main className="finale" data-team={winner ?? undefined}>
      <Confetti count={90} />
      <h1>{winner ? `Sieg für ${doc.teams[winner]}!` : 'Unentschieden!'}</h1>

      <div className="podium">
        {teamsIn(game).map((team) => {
          const turns = game.turns.filter((t) => t.team === team);
          const clean = turns.filter((t) => t.outcome === 'solved' && t.fails === 0).length;
          const before = levelOf(previousProgress[team].xp);
          const now = levelOf(progress[team].xp);
          return (
            <section key={team} className={`stand ${team === winner ? 'first' : ''}`} data-team={team}>
              <div className="bar" style={{ '--height': scores[team] / best } as React.CSSProperties}>
                <span className="digits">{scores[team]}</span>
              </div>
              <h2>{doc.teams[team]}</h2>
              <dl>
                <div><dt>Sofort gelöst</dt><dd>{clean} von {turns.length}</dd></div>
                <div><dt>Fehlversuche</dt><dd>{failsOf(game, team)}</dd></div>
              </dl>
              <p className="level-line">
                {now.level > before.level
                  ? <strong>Aufgestiegen: Level {now.level}, {now.title}!</strong>
                  : <>Level {now.level}, noch {now.missing} Punkte bis zum nächsten</>}
              </p>
              <ul className="earned">
                {badgesFor(game, team, doc.questions).map((badge) => (
                  <li key={badge.id} className={previousProgress[team].badges[badge.id] ? '' : 'new'} title={badge.description}>
                    <span>{badge.icon}</span> {badge.name}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="result-actions">
        <button type="button" className="button primary huge" onClick={startGame}>Revanche!</button>
        <button type="button" className="button light" onClick={() => { closeGame(); navigate('/'); }}>Zum Start</button>
      </div>
    </main>
  );
}
