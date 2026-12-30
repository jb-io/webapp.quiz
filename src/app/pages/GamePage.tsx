import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { failsOf, isFinished, nextTurn, scoresOf, streakBefore, teamsIn } from '../../core/game.ts';
import FullscreenButton from '../components/FullscreenButton.tsx';
import { IconClose, IconMute, IconSpeaker } from '../components/Icons.tsx';
import { stopSpeaking } from '../components/speech.ts';
import { useStore } from '../state/StateProvider.tsx';
import ResultView from './ResultView.tsx';
import TurnView from './TurnView.tsx';

export default function GamePage() {
  const { doc, game, setGame, finishGame } = useStore();
  const navigate = useNavigate();
  const index = game?.index;

  useEffect(() => {
    window.scrollTo(0, 0);
    return stopSpeaking;
  }, [index]);

  if (!game) return <Navigate to="/" replace />;
  if (isFinished(game)) return <ResultView game={game} />;

  const turn = game.turns[game.index];
  const question = doc.questions.find((q) => q.id === turn.questionId);
  if (!question) return <Navigate to="/" replace />;

  const scores = scoresOf(game);
  const next = () => {
    const following = nextTurn(game);
    if (isFinished(following)) finishGame(following);
    else setGame(following);
  };
  const toggleSound = () => setGame({ ...game, settings: { ...game.settings, sound: !game.settings.sound } });

  return (
    <main className="game" data-team={turn.team}>
      <header className="scoreboard" style={{ '--teams': teamsIn(game).length } as React.CSSProperties}>
        <div className="scoreboard-tools">
          <button type="button" className="round-button" onClick={() => navigate('/')} aria-label="Pause" title="Pause: Das Spiel lässt sich später fortsetzen">
            <IconClose />
          </button>
        </div>
        {teamsIn(game).map((team) => {
          const mine = game.turns.map((t, i) => ({ ...t, i })).filter((t) => t.team === team);
          const fails = failsOf(game, team);
          const streak = streakBefore(game, team, game.index + (turn.outcome ? 1 : 0));
          return (
            <section key={team} className={`score ${team === turn.team ? 'active' : ''}`} data-team={team}>
              <div className="score-name">
                <strong>{doc.teams[team]}</strong>
                <span>
                  {streak >= 2 && <em title="Serie ohne Fehlversuch">🔥 {streak}</em>}
                  <span className="fail-total" title="Fehlversuche">✗ {fails}</span>
                </span>
              </div>
              <span className="digits" key={scores[team]}>{scores[team]}</span>
              <div className="lane" role="img" aria-label={`${mine.filter((t) => t.outcome).length} von ${mine.length} Fragen gespielt`}>
                {mine.map((t) => (
                  <i key={t.i} className={`${t.outcome ? (t.outcome === 'missed' ? 'missed' : t.fails > 0 ? 'later' : 'clean') : ''} ${t.gold ? 'gold' : ''} ${t.i === game.index ? 'now' : ''}`} />
                ))}
              </div>
            </section>
          );
        })}
        <div className="scoreboard-tools">
          <button type="button" className="round-button" onClick={toggleSound} aria-label={game.settings.sound ? 'Töne ausschalten' : 'Töne einschalten'}>
            {game.settings.sound ? <IconSpeaker /> : <IconMute />}
          </button>
          <FullscreenButton />
        </div>
      </header>
      <TurnView key={game.index} game={game} question={question} onChange={setGame} onNext={next} />
    </main>
  );
}
