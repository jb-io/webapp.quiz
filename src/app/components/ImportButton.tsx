/**
 * Reads a question set. If there are questions already, the person decides
 * whether the set replaces them or is added.
 */
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import { mergeDoc } from '../../core/model.ts';
import { importJson } from '../../core/storage.ts';
import type { QuizDoc } from '../../core/types.ts';
import { useStore } from '../state/StateProvider.tsx';
import { IconUpload } from './Icons.tsx';

interface Props { label: string; className: string; onDone?: (message: string) => void; }

const isEmpty = (doc: QuizDoc) => doc.questions.length + doc.trios.length === 0;

/** "40 Fragen und 10 Wahrheitsrunden" */
function contentOf({ questions, trios }: QuizDoc): string {
  return [
    questions.length > 0 && (questions.length === 1 ? 'Eine Frage' : `${questions.length} Fragen`),
    trios.length > 0 && (trios.length === 1 ? 'eine Wahrheitsrunde' : `${trios.length} Wahrheitsrunden`),
  ].filter(Boolean).join(' und ');
}

export default function ImportButton({ label, className, onDone }: Props) {
  const { doc, replace } = useStore();
  const [error, setError] = useState('');
  const [pending, setPending] = useState<QuizDoc | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const apply = (next: QuizDoc, read: QuizDoc) => {
    replace(next);
    setPending(null);
    dialog.current?.close();
    onDone?.(`${contentOf(read)} eingelesen.`);
  };

  const take = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError('');
    try {
      const next = importJson(await file.text());
      if (isEmpty(next)) throw new Error('Die Datei enthält keine Fragen.');
      if (isEmpty(doc)) apply(next, next);
      else {
        setPending(next);
        dialog.current?.showModal();
      }
    } catch (err) {
      setError(err instanceof SyntaxError ? 'Das ist keine gültige JSON-Datei.' : (err as Error).message);
    }
    input.value = '';
  };

  return (
    <>
      <label className={className}>
        <IconUpload /> {label}
        <input type="file" accept="application/json,.json" className="visually-hidden" onChange={take} />
      </label>
      {error && <p className="import-error" role="alert">{error}</p>}
      <dialog ref={dialog} className="choice-dialog" onClose={() => setPending(null)}>
        {pending && (
          <>
            <h2>{contentOf(pending)} einlesen</h2>
            <p>Schon vorhanden: {contentOf(doc)}. Beim Hinzufügen bleibt das erhalten, beim Ersetzen wird es gelöscht.</p>
            <div className="row end">
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Abbrechen</button>
              <button type="button" className="btn danger" onClick={() => apply(pending, pending)}>Ersetzen</button>
              <button type="button" className="btn strong" onClick={() => apply(mergeDoc(doc, pending), pending)}>Hinzufügen</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
