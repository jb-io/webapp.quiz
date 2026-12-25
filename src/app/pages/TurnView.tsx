/** One turn: announcement, question with any number of attempts, solution. */
import { useEffect, useMemo, useRef, useState } from 'react';

import { boardOf, isBoardQuestion, isBoardComplete } from '../../core/board.ts';
import { checkAnswer, emptyAnswer, isAnswered, solutionOf } from '../../core/check.ts';
import { finishTurn, hasJoker, pointsNow, recordFail, secondsFor, streakBefore, useJoker as playJoker } from '../../core/game.ts';
import { helpFor } from '../../core/help.ts';
import { TYPE_LABELS } from '../../core/labels.ts';
import { createRng } from '../../core/random.ts';
import type { Answer, Game, Question } from '../../core/types.ts';
import Confetti from '../components/Confetti.tsx';
import { IconSpeaker } from '../components/Icons.tsx';
import { play } from '../components/sound.ts';
import { canSpeak, speak, stopSpeaking } from '../components/speech.ts';
import QuestionInput from '../questions/QuestionInput.tsx';
import { useStore } from '../state/StateProvider.tsx';

interface Props {
  game: Game;
  question: Question;
  onChange: (game: Game) => void;
  onNext: () => void;
}

const CHEERS = ['Volltreffer!', 'Stark!', 'Richtig!', 'Klasse!', 'Genau!', 'Super!'];

export default function TurnView({ game, question, onChange, onNext }: Props) {
  const { doc } = useStore();
  const turn = game.turns[game.index];
  const [started, setStarted] = useState(turn.outcome !== null);

  if (!started) return <Announcement game={game} question={question} onChange={onChange} onStart={() => setStarted(true)} />;
  return <Play game={game} question={question} onChange={onChange} onNext={onNext} teamName={doc.teams[turn.team]} />;
}

function Announcement({ game, question, onChange, onStart }: Omit<Props, 'onNext'> & { onStart: () => void }) {
  const { doc } = useStore();
  const turn = game.turns[game.index];
  const streak = streakBefore(game, turn.team);
  const canDouble = !turn.gold && !turn.doubled && hasJoker(game, turn.team, 'doubled');

  const double = () => {
    onChange(playJoker(game, 'doubled'));
    play('joker', game.settings.sound);
  };

  return (
    <section className={`announcement ${turn.gold ? 'is-gold' : ''}`}>
      <p className="round">Runde {Math.floor(game.index / 2) + 1} von {game.turns.length / 2}</p>
      <h1>{doc.teams[turn.team]}</h1>
      <p className="your-turn">ihr seid dran!</p>
      <p className="preview-line">{TYPE_LABELS[question.type]}{question.subject && ` · ${question.subject}`}</p>
      {turn.gold && <p className="gold-note">Goldfrage: Alle Punkte zählen doppelt!</p>}
      {turn.doubled && <p className="gold-note">Joker gespielt: Diese Frage zählt doppelt!</p>}
      {streak >= 2 && <p className="streak-note">🔥 {streak} in Folge ohne Fehlversuch</p>}
      <div className="announcement-actions">
        <button type="button" className="button primary huge" onClick={onStart} autoFocus>Frage zeigen</button>
        {canDouble && <button type="button" className="button joker" onClick={double}>Joker: doppelte Punkte</button>}
      </div>
    </section>
  );
}

function Play({ game, question, onChange, onNext, teamName }: Props & { teamName: string }) {
  const turn = game.turns[game.index];
  const done = turn.outcome !== null;
  const seed = game.seed + game.index * 7919;
  // Derived instead of stored: after a reload the joker still shows the same help.
  const help = useMemo(() => (turn.helped ? helpFor(question, createRng(seed)) : null), [turn.helped, question, seed]);
  const helpPossible = useMemo(() => helpFor(question, createRng(seed)) !== null, [question, seed]);

  const [answer, setAnswer] = useState<Answer>(() => (help?.kind === 'place' ? { kind: 'board', placement: help.placement } : emptyAnswer(question)));
  const [tried, setTried] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [timeUp, setTimeUp] = useState(false);
  const footRef = useRef<HTMLDivElement>(null);

  const blocked = [...tried, ...(help?.kind === 'remove' ? help.answers : [])];
  const worth = pointsNow(game, question);
  const { sound } = game.settings;

  const finish = (outcome: 'solved' | 'missed') => {
    stopSpeaking();
    onChange(finishTurn(game, question, outcome));
    play(outcome === 'solved' ? 'right' : 'wrong', sound);
  };

  const submit = (given: Answer = answer) => {
    if (done || !isAnswered(question, given)) return;
    const verdict = checkAnswer(question, given);
    if (verdict.correct) {
      finish('solved');
      return;
    }
    onChange(recordFail(game));
    play('wrong', sound);
    setMessage(verdict.hint || 'Das war es noch nicht.');
    if (question.type === 'choice' && !question.multiple && given.kind === 'choice') {
      setTried([...tried, ...given.picked]);
      setAnswer(emptyAnswer(question));
    }
    if (question.type === 'math') setAnswer(emptyAnswer(question));
  };

  const change = (next: Answer) => {
    setAnswer(next);
    // The last puzzle piece in the right spot needs no confirmation.
    if (question.type === 'puzzle' && next.kind === 'board' && checkAnswer(question, next).correct) finish('solved');
  };

  const takeHelp = () => {
    onChange(playJoker(game, 'helped'));
    play('joker', sound);
    const given = helpFor(question, createRng(seed));
    if (given?.kind === 'place') setAnswer({ kind: 'board', placement: given.placement });
    if (given?.kind === 'remove' && answer.kind === 'choice') {
      setAnswer({ kind: 'choice', picked: answer.picked.filter((i) => !given.answers.includes(i)) });
    }
  };

  const seconds = secondsFor(question, game.settings);
  const expire = () => { setTimeUp(true); finish('missed'); };

  // On a tablet in portrait format the result may lie below the fold.
  useEffect(() => { if (done) footRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [done]);

  const puzzleFull = question.type === 'puzzle' && isBoardQuestion(question) && answer.kind === 'board'
    && isBoardComplete(boardOf(question), answer.placement);

  return (
    <section className={`card ${done ? `done ${turn.outcome}` : ''}`}>
      {turn.outcome === 'solved' && <Confetti />}
      <div className="card-top">
        <span className="chip">Klasse {question.grade}</span>
        {question.subject && <span className="chip">{question.subject}</span>}
        {(turn.gold || turn.doubled) && <span className="chip gold">Zählt doppelt</span>}
        <span className="grow" />
        {!done && seconds > 0 && <Countdown seconds={seconds} onExpire={expire} />}
        {canSpeak && (
          <button type="button" className="round-button" onClick={() => speak(question)} aria-label="Frage vorlesen" title="Vorlesen"><IconSpeaker /></button>
        )}
      </div>

      <h1 className="prompt">{question.prompt}</h1>
      {question.image && <img className="question-image" src={question.image} alt="" />}

      <div className="answer-area" key={done ? 'done' : `try-${turn.fails}`} data-shake={!done && turn.fails > 0 && message ? '' : undefined}>
        {turn.outcome === 'missed' && <p className="type-note">So ist es richtig:</p>}
        <QuestionInput
          question={question}
          answer={done ? solutionOf(question) : answer}
          onChange={change}
          seed={seed}
          disabled={done}
          mark={done ? 'right' : 'none'}
          blocked={done ? [] : blocked}
          onSubmit={() => submit()}
        />
      </div>

      {!done && (help?.kind === 'hint' || message) && (
        <div className="messages" aria-live="polite">
          {message && <p className="message miss">{message} Versucht es noch einmal!</p>}
          {help?.kind === 'hint' && <p className="message hint">{help.text}</p>}
        </div>
      )}

      <div className="card-foot" ref={footRef}>
        {done ? (
          <>
            <div className="outcome" aria-live="polite">
              {turn.outcome === 'solved' ? (
                <>
                  <strong>{CHEERS[game.index % CHEERS.length]} <span className="gain">+{turn.points}</span></strong>
                  <p>{pointsText(turn.fails, worth)}</p>
                </>
              ) : (
                <>
                  <strong>{timeUp ? 'Die Zeit ist um.' : 'Diesmal keine Punkte.'}</strong>
                  <p>{failText(turn.fails)}</p>
                </>
              )}
              {question.explanation && <p className="explanation">{question.explanation}</p>}
            </div>
            <button type="button" className="button primary" onClick={onNext} autoFocus>
              {game.index + 1 === game.turns.length ? 'Zum Ergebnis' : 'Weiter'}
            </button>
          </>
        ) : (
          <>
            <div className="stakes">
              <span><strong>{worth.total}</strong> Punkte möglich</span>
              <Fails count={turn.fails} max={game.settings.maxTries} />
            </div>
            <div className="actions">
            {helpPossible && hasJoker(game, turn.team, 'helped') && (
              <button type="button" className="button joker" onClick={takeHelp}>Joker: Hilfe</button>
            )}
            <button
              type="button" className="button quiet"
              onClick={() => { if (confirm(`${teamName}, wollt ihr wirklich auflösen? Dann gibt es keine Punkte.`)) finish('missed'); }}
            >
              Auflösen
            </button>
            {question.type === 'puzzle'
              ? puzzleFull && <span className="type-note">Da stimmt noch etwas nicht. Tauscht Teile!</span>
              : <button type="button" className="button primary" disabled={!isAnswered(question, answer)} onClick={() => submit()}>Prüfen</button>}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Fails({ count, max }: { count: number; max: number }) {
  if (max > 0) {
    return (
      <span className="fails" role="img" aria-label={`${count} von ${max} Versuchen verbraucht`}>
        {Array.from({ length: max }, (_, i) => <i key={i} className={i < count ? 'used' : ''}>{i < count ? '✗' : ''}</i>)}
      </span>
    );
  }
  return <span className={`fail-count ${count > 0 ? 'some' : ''}`} key={count}>✗ {failText(count)}</span>;
}

function failText(count: number): string {
  if (count === 0) return 'Kein Fehlversuch';
  return count === 1 ? '1 Fehlversuch' : `${count} Fehlversuche`;
}

function pointsText(fails: number, { bonus, factor }: { bonus: number; factor: number }): string {
  const parts = [fails === 0 ? 'Beim ersten Versuch gelöst' : `Gelöst nach ${failText(fails).replace('Fehlversuche', 'Fehlversuchen')}`];
  if (bonus > 0) parts.push(`${bonus} Bonus für die Serie`);
  if (factor > 1) parts.push('doppelt gezählt');
  return `${parts.join(', ')}.`;
}

function Countdown({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  useEffect(() => { expire.current = onExpire; });
  useEffect(() => {
    const deadline = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(rest);
      if (rest === 0) {
        clearInterval(timer);
        expire.current();
      }
    }, 200);
    return () => clearInterval(timer);
  }, [seconds]);
  return (
    <span className={`countdown ${left <= 10 ? 'hurry' : ''}`} role="timer" style={{ '--share': left / seconds } as React.CSSProperties}>{left}</span>
  );
}
