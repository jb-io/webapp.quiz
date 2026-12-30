/**
 * Shows any question and collects its answer. Game, solution and the preview
 * in the editor use this same component, so the preview cannot differ.
 */
import { useEffect, useMemo } from 'react';

import { isBoardQuestion } from '../../core/board.ts';
import { createRng, shuffle } from '../../core/random.ts';
import type {
  Answer, ChoiceQuestion, EstimateQuestion, MathQuestion, Question, TrueFalseQuestion,
} from '../../core/types.ts';
import { IconBackspace, IconCheck, IconClose } from '../components/Icons.tsx';
import BoardInput from './BoardInput.tsx';
import SpotInput from './SpotInput.tsx';
import WordsearchInput from './WordsearchInput.tsx';

interface Props {
  question: Question;
  answer: Answer;
  onChange: (answer: Answer) => void;
  /** Same seed, same arrangement — also after a reload. */
  seed: number;
  disabled?: boolean;
  /** 'right' colors the shown answer as correct. */
  mark?: 'none' | 'right';
  /** Choice options that are out: tried already or removed by the joker. */
  blocked?: number[];
  onSubmit?: () => void;
}

export default function QuestionInput({
  question, answer, onChange, seed, disabled = false, mark = 'none', blocked = [], onSubmit,
}: Props) {
  if (question.type === 'choice' && answer.kind === 'choice') {
    return (
      <Choice
        question={question} picked={answer.picked} seed={seed} disabled={disabled} mark={mark} blocked={blocked}
        onChange={(picked) => onChange({ kind: 'choice', picked })}
      />
    );
  }
  if (question.type === 'truefalse' && answer.kind === 'bool') {
    return <TrueFalse question={question} value={answer.value} disabled={disabled} mark={mark} onChange={(value) => onChange({ kind: 'bool', value })} />;
  }
  if (question.type === 'math' && answer.kind === 'text') {
    return <MathInput question={question} value={answer.value} disabled={disabled} mark={mark} onChange={(value) => onChange({ kind: 'text', value })} onSubmit={onSubmit} />;
  }
  if (question.type === 'estimate' && answer.kind === 'number') {
    return <Estimate question={question} value={answer.value} disabled={disabled} mark={mark} onChange={(value) => onChange({ kind: 'number', value })} />;
  }
  if (question.type === 'spot' && answer.kind === 'marks') {
    return <SpotInput question={question} marks={answer.marks} disabled={disabled} mark={mark} onChange={(marks) => onChange({ kind: 'marks', marks })} />;
  }
  if (question.type === 'wordsearch' && answer.kind === 'found') {
    return <WordsearchInput question={question} found={answer.words} seed={seed} disabled={disabled} onChange={(words) => onChange({ kind: 'found', words })} />;
  }
  if (isBoardQuestion(question) && answer.kind === 'board') {
    return (
      <BoardInput
        question={question} placement={answer.placement} seed={seed} disabled={disabled} mark={mark}
        onChange={(placement) => onChange({ kind: 'board', placement })}
      />
    );
  }
  return null;
}

interface Field<Q, V> { question: Q; value: V; onChange: (value: V) => void; disabled: boolean; mark: 'none' | 'right'; }

function Choice({ question, picked, seed, disabled, mark, blocked, onChange }: {
  question: ChoiceQuestion; picked: number[]; seed: number; disabled: boolean;
  mark: 'none' | 'right'; blocked: number[]; onChange: (picked: number[]) => void;
}) {
  const order = useMemo(() => shuffle(question.answers.map((_, i) => i), createRng(seed)), [question.answers, seed]);
  const toggle = (i: number) => {
    if (!question.multiple) onChange([i]);
    else onChange(picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i]);
  };
  return (
    <div className="choice" role="group">
      {question.multiple && !disabled && <p className="type-note">Mehrere Antworten sind richtig.</p>}
      {order.map((i) => {
        const on = picked.includes(i);
        return (
          <button
            key={i}
            type="button"
            className={`option ${on ? 'on' : ''} ${on && mark === 'right' ? 'right' : ''} ${blocked.includes(i) ? 'out' : ''}`}
            aria-pressed={on}
            disabled={disabled || blocked.includes(i)}
            onClick={() => toggle(i)}
          >
            <span className={`tick ${question.multiple ? 'square' : ''}`}>{on && <IconCheck />}</span>
            {question.answers[i].text}
          </button>
        );
      })}
    </div>
  );
}

function TrueFalse({ value, onChange, disabled, mark }: Field<TrueFalseQuestion, boolean | null>) {
  return (
    <div className="truefalse">
      {[true, false].map((side) => (
        <button
          key={String(side)}
          type="button"
          className={`verdict ${value === side ? 'on' : ''} ${value === side && mark === 'right' ? 'right' : ''}`}
          aria-pressed={value === side}
          disabled={disabled}
          onClick={() => onChange(side)}
        >
          {side ? <IconCheck /> : <IconClose />}
          {side ? 'Stimmt' : 'Stimmt nicht'}
        </button>
      ))}
    </div>
  );
}

const MAX_DIGITS = 9;

function MathInput({ question, value, onChange, disabled, mark, onSubmit }: Field<MathQuestion, string> & { onSubmit?: () => void }) {
  // Younger children only see the keys they know.
  const extended = question.grade >= 5 || /\D/.test(question.answer);
  const press = (key: string) => {
    if (key === 'back') onChange(value.slice(0, -1));
    else if (value.length < MAX_DIGITS) onChange(value + key);
  };

  // A Windows PC has a real keyboard; typing should work without a click first.
  useEffect(() => {
    if (disabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select') || event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^\d$/.test(event.key)) press(event.key);
      else if (event.key === 'Backspace') press('back');
      else if (extended && [',', '/', '-'].includes(event.key)) press(event.key);
      else if (extended && event.key === '.') press(',');
      else if (event.key === 'Enter' && !target.closest('button')) onSubmit?.();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', ...(extended ? [',', '0', '/'] : ['', '0'])];
  return (
    <div className={`math ${disabled ? 'solo' : ''}`}>
      <div className="calculation">
        {question.term && <span className="term">{question.term} =</span>}
        <output className={`result ${mark === 'right' ? 'right' : ''}`}>{value || '?'}</output>
        {question.unit && <span className="unit">{question.unit}</span>}
      </div>
      {!disabled && (
        <div className="keypad">
          {keys.map((key, i) => (key === '' ? <span key={i} /> : <button key={key} type="button" onClick={() => press(key)}>{key}</button>))}
          {extended && <button type="button" onClick={() => press('-')} aria-label="Minus">−</button>}
          <button type="button" className={extended ? 'wide' : ''} onClick={() => press('back')} aria-label="Letztes Zeichen löschen"><IconBackspace /></button>
        </div>
      )}
    </div>
  );
}

function Estimate({ question, value, onChange, disabled, mark }: Field<EstimateQuestion, number | null>) {
  const { min, max, step, unit } = question;
  const middle = min + Math.round((max - min) / 2 / step) * step;
  const shown = value ?? middle;
  const nudge = (by: number) => onChange(Math.min(max, Math.max(min, shown + by * step)));
  return (
    <div className="estimate">
      <output className={`result ${value === null ? 'idle' : ''} ${mark === 'right' ? 'right' : ''}`}>
        {shown.toLocaleString('de-DE')} <small>{unit}</small>
      </output>
      <div className="slider">
        <button type="button" disabled={disabled} onClick={() => nudge(-1)} aria-label="Etwas weniger">−</button>
        <input
          type="range" min={min} max={max} step={step} value={shown} disabled={disabled} aria-label="Schätzung"
          style={{ '--share': `${((shown - min) / (max - min)) * 100}%` } as React.CSSProperties}
          onChange={(e) => onChange(Number(e.target.value))}
          // Touching the handle without moving it is an answer, too: the middle.
          onClick={(e) => { if (value === null) onChange(Number(e.currentTarget.value)); }}
        />
        <button type="button" disabled={disabled} onClick={() => nudge(1)} aria-label="Etwas mehr">+</button>
      </div>
      <div className="slider-ends"><span>{min.toLocaleString('de-DE')}</span><span>{max.toLocaleString('de-DE')}</span></div>
    </div>
  );
}
