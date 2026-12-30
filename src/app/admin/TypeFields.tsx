/** The part of the editor that differs per question type. */
import type { ReactNode } from 'react';

import { PUZZLE_SIZES } from '../../core/model.ts';
import { SCENES, maxSpots } from '../../core/scenes.ts';
import type { ChoiceQuestion, Question } from '../../core/types.ts';
import { IconDown, IconPlus, IconTrash, IconUp } from '../components/Icons.tsx';
import ImagePicker from '../components/ImagePicker.tsx';
import { MOTIFS, pictureUrl, sceneUrl } from '../questions/motifs.ts';

interface Props { question: Question; patch: (change: Partial<Question>) => void; }

export default function TypeFields({ question, patch }: Props) {
  switch (question.type) {
    case 'choice': return <ChoiceFields question={question} patch={patch} />;
    case 'truefalse':
      return (
        <fieldset>
          <legend>Die Behauptung …</legend>
          <label className="inline"><input type="radio" checked={question.correct} onChange={() => patch({ correct: true })} /> stimmt</label>
          <label className="inline"><input type="radio" checked={!question.correct} onChange={() => patch({ correct: false })} /> stimmt nicht</label>
        </fieldset>
      );
    case 'math':
      return (
        <div className="fields">
          <label>Aufgabe (leer bei Textaufgaben)
            <input value={question.term} placeholder="7 · 8" onChange={(e) => patch({ term: e.target.value })} />
          </label>
          <label>Ergebnis
            <input value={question.answer} placeholder="56 oder 2,5 oder 3/4" onChange={(e) => patch({ answer: e.target.value })} />
          </label>
          <label>Einheit
            <input value={question.unit} placeholder="cm" onChange={(e) => patch({ unit: e.target.value })} />
          </label>
        </div>
      );
    case 'estimate': {
      const field = (label: string, key: 'min' | 'max' | 'answer' | 'tolerance' | 'step') => (
        <label>{label}
          <input type="number" step="any" value={Number.isNaN(question[key]) ? '' : question[key]} onChange={(e) => patch({ [key]: e.target.valueAsNumber })} />
        </label>
      );
      return (
        <div className="fields">
          {field('Lösung', 'answer')}
          {field('Erlaubte Abweichung', 'tolerance')}
          {field('Regler von', 'min')}
          {field('Regler bis', 'max')}
          {field('Schrittweite', 'step')}
          <label>Einheit<input value={question.unit} onChange={(e) => patch({ unit: e.target.value })} /></label>
        </div>
      );
    }
    case 'match':
      return (
        <Rows
          title="Passende Paare" items={question.pairs} create={() => ({ left: '', right: '' })} onChange={(pairs) => patch({ pairs })}
          render={(pair, set) => (
            <>
              <input aria-label="Links" placeholder="Links" value={pair.left} onChange={(e) => set({ ...pair, left: e.target.value })} />
              <input aria-label="Rechts (wird gezogen)" placeholder="Rechts (wird gezogen)" value={pair.right} onChange={(e) => set({ ...pair, right: e.target.value })} />
            </>
          )}
        />
      );
    case 'sort':
      return (
        <Rows
          title="Gruppen" items={question.groups} create={() => ({ name: '', items: ['', ''] })} onChange={(groups) => patch({ groups })}
          render={(group, set) => (
            <div className="group-fields">
              <input aria-label="Name der Gruppe" placeholder="Name der Gruppe" value={group.name} onChange={(e) => set({ ...group, name: e.target.value })} />
              <TextRows title="Begriffe" items={group.items} onChange={(items) => set({ ...group, items })} />
            </div>
          )}
        />
      );
    case 'order':
      return <TextRows title="Begriffe in der richtigen Reihenfolge" items={question.items} sortable onChange={(items) => patch({ items })} />;
    case 'cloze':
      return (
        <>
          <label>Text, die Lücken in [eckigen Klammern]
            <textarea rows={3} value={question.text} placeholder="Der [Hund] bellt." onChange={(e) => patch({ text: e.target.value })} />
          </label>
          <TextRows title="Zusätzliche falsche Wörter" items={question.extras} onChange={(extras) => patch({ extras })} />
        </>
      );
    case 'word':
      return <label>Lösungswort<input value={question.word} maxLength={14} onChange={(e) => patch({ word: e.target.value })} /></label>;
    case 'wordsearch':
      return (
        <>
          <TextRows title="Versteckte Wörter (3 bis 12 Buchstaben)" items={question.words} onChange={(words) => patch({ words })} />
          <fieldset>
            <legend>Schwierigkeit</legend>
            <label className="inline"><input type="radio" checked={!question.hard} onChange={() => patch({ hard: false })} /> Leicht: waagerecht und senkrecht, die Wörter stehen daneben</label>
            <label className="inline"><input type="radio" checked={question.hard} onChange={() => patch({ hard: true })} /> Schwer: auch schräg und rückwärts, nur Anfangsbuchstaben stehen daneben</label>
          </fieldset>
        </>
      );
    case 'spot':
      return (
        <>
          <fieldset>
            <legend>Bild</legend>
            <div className="motifs wide">
              {SCENES.map((s) => (
                <button key={s.id} type="button" aria-pressed={question.scene === s.id} onClick={() => patch({ scene: s.id, count: Math.min(question.count, maxSpots(s.id)) })}>
                  <img src={sceneUrl(s.id, 0)} alt="" />{s.name}
                </button>
              ))}
            </div>
          </fieldset>
          <label>Unterschiede
            <select value={question.count} onChange={(e) => patch({ count: Number(e.target.value) })}>
              {Array.from({ length: maxSpots(question.scene) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </label>
        </>
      );
    case 'puzzle':
      return (
        <>
          <fieldset>
            <legend>Bild</legend>
            <div className="motifs">
              {MOTIFS.map((m) => (
                <button key={m.id} type="button" aria-pressed={question.picture === m.id} onClick={() => patch({ picture: m.id })}>
                  <img src={m.url} alt="" />{m.name}
                </button>
              ))}
              {question.picture.startsWith('data:') && <button type="button" aria-pressed><img src={pictureUrl(question.picture)} alt="" />Eigenes</button>}
            </div>
            <ImagePicker label="Eigenes Bild" square onPick={(picture) => patch({ picture })} />
          </fieldset>
          <label>Teile
            <select value={question.size} onChange={(e) => patch({ size: Number(e.target.value) })}>
              {PUZZLE_SIZES.map((n) => <option key={n} value={n}>{n} × {n} ({n * n} Teile)</option>)}
            </select>
          </label>
        </>
      );
  }
}

function ChoiceFields({ question, patch }: { question: ChoiceQuestion; patch: Props['patch'] }) {
  const setMultiple = (multiple: boolean) => {
    const first = question.answers.findIndex((a) => a.correct);
    // Only one right answer may remain for single choice.
    patch({ multiple, answers: multiple ? question.answers : question.answers.map((a, i) => ({ ...a, correct: i === first })) });
  };
  const setCorrect = (index: number, correct: boolean) => patch({
    answers: question.answers.map((a, i) => ({ ...a, correct: i === index ? correct : question.multiple && a.correct })),
  });
  return (
    <>
      <fieldset>
        <legend>Art</legend>
        <label className="inline"><input type="radio" checked={!question.multiple} onChange={() => setMultiple(false)} /> Eine richtige Antwort</label>
        <label className="inline"><input type="radio" checked={question.multiple} onChange={() => setMultiple(true)} /> Mehrere richtige Antworten</label>
      </fieldset>
      <Rows
        title="Antworten (richtige markieren)" items={question.answers} create={() => ({ text: '', correct: false })}
        onChange={(answers) => patch({ answers })}
        render={(answer, set, i) => (
          <>
            <input
              type={question.multiple ? 'checkbox' : 'radio'} aria-label="Richtig" checked={answer.correct}
              onChange={(e) => setCorrect(i, e.target.checked)}
            />
            <input aria-label={`Antwort ${i + 1}`} value={answer.text} onChange={(e) => set({ ...answer, text: e.target.value })} />
          </>
        )}
      />
    </>
  );
}

interface RowsProps<T> {
  title: string;
  items: T[];
  create: () => T;
  onChange: (items: T[]) => void;
  render: (item: T, set: (item: T) => void, index: number) => ReactNode;
  sortable?: boolean;
}

function Rows<T>({ title, items, create, onChange, render, sortable = false }: RowsProps<T>) {
  const swap = (a: number, b: number) => {
    const next = [...items];
    [next[a], next[b]] = [next[b], next[a]];
    onChange(next);
  };
  return (
    <fieldset>
      <legend>{title}</legend>
      {items.map((item, i) => (
        <div className="row" key={i}>
          {render(item, (value) => onChange(items.map((old, at) => (at === i ? value : old))), i)}
          {sortable && (
            <>
              <button type="button" className="btn icon" disabled={i === 0} onClick={() => swap(i, i - 1)} aria-label="Nach oben"><IconUp /></button>
              <button type="button" className="btn icon" disabled={i === items.length - 1} onClick={() => swap(i, i + 1)} aria-label="Nach unten"><IconDown /></button>
            </>
          )}
          <button type="button" className="btn icon danger" onClick={() => onChange(items.filter((_, at) => at !== i))} aria-label="Entfernen"><IconTrash /></button>
        </div>
      ))}
      <button type="button" className="btn" onClick={() => onChange([...items, create()])}><IconPlus /> Hinzufügen</button>
    </fieldset>
  );
}

function TextRows({ title, items, onChange, sortable }: { title: string; items: string[]; onChange: (items: string[]) => void; sortable?: boolean }) {
  return (
    <Rows
      title={title} items={items} create={() => ''} onChange={onChange} sortable={sortable}
      render={(item, set, i) => <input aria-label={`${title} ${i + 1}`} value={item} onChange={(e) => set(e.target.value)} />}
    />
  );
}
