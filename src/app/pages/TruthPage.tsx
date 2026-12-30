/** The joint game: three similar statements, find the true one (A15). */
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { TRUTH_POINTS, guess, isRunOver, nextRound, rankOf, roundPoints, runPoints, statementsOf } from '../../core/truth.ts';
import type { Trio, TruthRun } from '../../core/types.ts';
import Confetti from '../components/Confetti.tsx';
import FullscreenButton from '../components/FullscreenButton.tsx';
import { IconCheck, IconClose, IconSpeaker } from '../components/Icons.tsx';
import { play } from '../components/sound.ts';
import { canSpeak, say, stopSpeaking } from '../components/speech.ts';
import { useStore } from '../state/StateProvider.tsx';

export default function TruthPage() {
  const { doc, truth } = useStore();
  const navigate = useNavigate();
  const { run } = truth;
  const index = run?.index;

  useEffect(() => {
    window.scrollTo(0, 0);
    return stopSpeaking;
  }, [index]);

  if (!run || run.rounds.length === 0) return <Navigate to="/" replace />;
  if (isRunOver(run)) return <TruthResult run={run} />;
  const trio = doc.trios.find((t) => t.id === run.rounds[run.index].trioId);
  if (!trio) return <Navigate to="/" replace />;

  return (
    <main className="game truth" data-team="all">
      <header className="scoreboard joint">
        <button type="button" className="round-button" onClick={() => navigate('/')} aria-label="Pause" title="Pause: Das Spiel lässt sich später fortsetzen"><IconClose /></button>
        <div className="score active">
          <strong className="score-name">Runde {run.index + 1} von {run.rounds.length}</strong>
          <span className="digits" key={runPoints(run)}>{runPoints(run)}</span>
          <div className="lane" aria-hidden>
            {run.rounds.map((r, i) => (
              <i key={r.trioId} className={`${r.done ? ['clean', 'later', 'missed'][r.wrong.length] : ''} ${i === run.index ? 'now' : ''}`} />
            ))}
          </div>
        </div>
        <FullscreenButton />
      </header>
      <Round key={run.index} run={run} trio={trio} />
    </main>
  );
}

function Round({ run, trio }: { run: TruthRun; trio: Trio }) {
  const { doc, setTruthRun } = useStore();
  const [picked, setPicked] = useState<number | null | undefined>(undefined);
  const round = run.rounds[run.index];
  const statements = statementsOf(trio, run);
  const { sound } = doc.settings;
  const points = roundPoints(round);

  const confirmPick = () => {
    if (picked === undefined) return;
    setTruthRun(guess(run, picked));
    play(picked === null ? 'right' : 'wrong', sound);
    setPicked(undefined);
  };

  return (
    <section className={`card ${round.done ? `done ${points > 0 ? 'solved' : 'missed'}` : ''}`}>
      {round.done && points > 0 && <Confetti />}
      <div className="card-top">
        {trio.topic && <span className="chip">{trio.topic}</span>}
        <span className="grow" />
        {canSpeak && (
          <button type="button" className="round-button" onClick={() => say(statements.map((s) => s.text))} aria-label="Sätze vorlesen" title="Vorlesen"><IconSpeaker /></button>
        )}
      </div>
      <h1 className="prompt">Welcher Satz ist wahr?</h1>
      <div className="answer-area">
        <div className="statements">
          {statements.map(({ text, lie }) => {
            const exposed = lie !== null && (round.done || round.wrong.includes(lie));
            const proven = lie === null && round.done;
            return (
              <button
                key={text} type="button" aria-pressed={picked === lie} disabled={round.done || exposed}
                className={`option ${picked === lie ? 'on' : ''} ${proven ? 'right' : ''} ${exposed ? 'lie' : ''}`}
                onClick={() => setPicked(lie)}
              >
                <span className="tick">{exposed ? <IconClose /> : (proven || picked === lie) && <IconCheck />}</span>
                <span>{text}</span>
                {exposed && <em>Gelogen!</em>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="card-foot">
        {round.done ? (
          <>
            <div className="outcome" aria-live="polite">
              <strong>{points > 0 ? <>Wahrheit gefunden! <span className="gain">+{points}</span></> : 'Diesmal haben die Lügen gewonnen.'}</strong>
              {trio.explanation && <p className="explanation">{trio.explanation}</p>}
            </div>
            <button type="button" className="button primary" autoFocus onClick={() => setTruthRun(nextRound(run))}>
              {run.index + 1 === run.rounds.length ? 'Zum Ergebnis' : 'Weiter'}
            </button>
          </>
        ) : (
          <>
            <p className="stakes">
              <span><strong>{TRUTH_POINTS[round.wrong.length]}</strong> Punkte möglich</span>
              {round.wrong.length > 0 && <span className="fail-count some">Reingefallen! Noch ein Versuch.</span>}
            </p>
            <div className="actions">
              <button type="button" className="button primary" disabled={picked === undefined} onClick={confirmPick}>Das ist wahr!</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function TruthResult({ run }: { run: TruthRun }) {
  const { doc, truth, startTruth } = useStore();
  const navigate = useNavigate();
  const points = runPoints(run);
  const atOnce = run.rounds.filter((r) => r.wrong.length === 0).length;

  useEffect(() => { play('fanfare', doc.settings.sound); }, [run]);

  return (
    <main className="finale truth-result" data-team="all">
      <Confetti count={90} />
      <h1>{rankOf(run)}!</h1>
      <section className="stand">
        <span className="digits">{points}</span>
        <p>von {run.rounds.length * TRUTH_POINTS[0]} Punkten</p>
        <dl>
          <div><dt>Sofort durchschaut</dt><dd>{atOnce} von {run.rounds.length}</dd></div>
          <div><dt>Euer Rekord</dt><dd>{truth.best}</dd></div>
        </dl>
      </section>
      <div className="result-actions">
        <button type="button" className="button primary huge" onClick={startTruth}>Noch einmal!</button>
        <button type="button" className="button light" onClick={() => navigate('/')}>Zum Start</button>
      </div>
    </main>
  );
}
