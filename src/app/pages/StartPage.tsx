import { Link, useNavigate } from 'react-router-dom';

import { playableFor, roundsFor, teamsWith } from '../../core/game.ts';
import { TEAMS } from '../../core/model.ts';
import { BADGES, levelOf } from '../../core/rewards.ts';
import { isRunOver, playableTrios } from '../../core/truth.ts';
import type { GameSettings, TeamId } from '../../core/types.ts';
import ImportButton from '../components/ImportButton.tsx';
import FullscreenButton from '../components/FullscreenButton.tsx';
import { IconSettings } from '../components/Icons.tsx';
import Segments from '../components/Segments.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function StartPage() {
  const { doc, game, update, startGame, truth, startTruth } = useStore();
  const navigate = useNavigate();
  const { settings } = doc;
  const rounds = roundsFor(doc.questions, settings);
  const available = roundsFor(doc.questions, { ...settings, perTeam: 0 });
  const playing = teamsWith(doc.questions);
  const set = (patch: Partial<GameSettings>) => update((draft) => { Object.assign(draft.settings, patch); });

  const start = () => {
    if (game && !confirm('Es läuft noch ein Spiel. Trotzdem neu anfangen?')) return;
    startGame();
    navigate('/spiel');
  };

  const trios = playableTrios(doc.trios).length;
  const together = () => {
    if (!truth.run || isRunOver(truth.run)) startTruth();
    navigate('/wahrheit');
  };

  return (
    <main className="start">
      <header className="start-head">
        <h1>{doc.title}</h1>
        <div className="corner">
          <FullscreenButton />
          <Link to="/verwaltung" className="round-button" title="Verwaltung" aria-label="Verwaltung"><IconSettings /></Link>
        </div>
      </header>

      <div className="court">
        {(playing.length > 0 ? playing : TEAMS).map((team) => <TeamField key={team} team={team} />)}
        <div className="kickoff">
          <button type="button" onClick={start} disabled={rounds === 0}>
            <strong>Los!</strong>
            <span>{rounds === 0 ? 'keine Fragen' : `${rounds} ${rounds === 1 ? 'Runde' : 'Runden'}`}</span>
          </button>
        </div>
      </div>

      {trios > 0 && (
        <button type="button" className="together" onClick={together}>
          <strong>Zwei Lügen, eine Wahrheit</strong>
          <span>Alle zusammen{truth.best > 0 && `, Rekord ${truth.best} Punkte`}</span>
        </button>
      )}

      {available === 0 ? (
        <section className="setup first-steps">
          <p>
            <strong>Noch keine Fragen für mindestens zwei Teams.</strong> Lies ein Fragenset ein (JSON-Datei)
            oder lege in der Verwaltung eigene Fragen an.
          </p>
          {/* A finalised quiz only takes new questions behind the PIN. */}
          {!doc.lock && <ImportButton className="button primary" label="Fragenset importieren" />}
          <Link to="/verwaltung" className="button light">Zur Verwaltung</Link>
        </section>
      ) : (
      <section className="setup" aria-label="Spieleinstellungen">
        {game && (
          <button type="button" className="button primary resume" onClick={() => navigate('/spiel')}>
            Spiel fortsetzen (Frage {game.index + 1} von {game.turns.length})
          </button>
        )}
        <Segments
          label="Fragen pro Team" value={settings.perTeam} onChange={(perTeam) => set({ perTeam })}
          options={[...[5, 10, 15].filter((n) => n < available).map((n) => ({ value: n, label: String(n) })), { value: 0, label: `Alle ${available}` }]}
        />
        <Segments
          label="Versuche" value={settings.maxTries} onChange={(maxTries) => set({ maxTries })}
          options={[{ value: 0, label: 'Bis gelöst' }, { value: 3, label: '3' }, { value: 2, label: '2' }, { value: 1, label: '1' }]}
        />
        <Segments
          label="Zeit pro Frage" value={settings.seconds} onChange={(seconds) => set({ seconds })}
          options={[{ value: 0, label: 'Ohne' }, { value: 90, label: '90 s' }, { value: 60, label: '60 s' }, { value: 30, label: '30 s' }]}
        />
        <Segments
          label="Töne" value={settings.sound} onChange={(sound) => set({ sound })}
          options={[{ value: true, label: 'An' }, { value: false, label: 'Aus' }]}
        />
      </section>
      )}
    </main>
  );
}

function TeamField({ team }: { team: TeamId }) {
  const { doc, progress } = useStore();
  const { xp, wins, badges } = progress[team];
  const level = levelOf(xp);
  const grades = [...new Set(playableFor(doc.questions, team).map((q) => q.grade))].sort((a, b) => a - b);
  return (
    <section className="field" data-team={team}>
      <h2>{doc.teams[team]}</h2>
      {grades.length > 0 && <p className="field-grade">Klasse {grades.join(', ')}</p>}
      <div className="level">
        <p><strong>Level {level.level}</strong> {level.title}</p>
        <div className="xp" role="img" aria-label={`Noch ${level.missing} Punkte bis Level ${level.level + 1}`}>
          <i style={{ width: `${level.share * 100}%` }} />
        </div>
        <p className="level-foot">
          <span>{wins === 1 ? '1 Sieg' : `${wins} Siege`}</span>
          <Link to="/abzeichen">{Object.keys(badges).length} von {BADGES.length} Abzeichen</Link>
        </p>
      </div>
    </section>
  );
}
