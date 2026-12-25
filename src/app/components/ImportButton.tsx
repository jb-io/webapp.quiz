/**
 * Reads a question set. If there are questions already, the person decides
 * whether the set replaces them or is added.
 */
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import { mergeQuestions } from '../../core/model.ts';
import { importJson } from '../../core/storage.ts';
import type { QuizDoc } from '../../core/types.ts';
import { useStore } from '../state/StateProvider.tsx';
import { IconUpload } from './Icons.tsx';

interface Props { label: string; className: string; onDone?: (message: string) => void; }

export default function ImportButton({ label, className, onDone }: Props) {
  const { doc, replace } = useStore();
  const [error, setError] = useState('');
  const [pending, setPending] = useState<QuizDoc | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const apply = (next: QuizDoc, count: number) => {
    replace(next);
    setPending(null);
    dialog.current?.close();
    onDone?.(count === 1 ? 'Eine Frage eingelesen.' : `${count} Fragen eingelesen.`);
  };

  const take = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError('');
    try {
      const next = importJson(await file.text());
      if (next.questions.length === 0) throw new Error('Die Datei enthält keine Fragen.');
      if (doc.questions.length === 0) apply(next, next.questions.length);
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
            <h2>{pending.questions.length} Fragen einlesen</h2>
            <p>Im Quiz sind schon {doc.questions.length} Fragen. Beim Hinzufügen bleiben sie erhalten, beim Ersetzen werden sie gelöscht.</p>
            <div className="row end">
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Abbrechen</button>
              <button type="button" className="btn danger" onClick={() => apply(pending, pending.questions.length)}>Ersetzen</button>
              <button type="button" className="btn strong" onClick={() => apply(mergeQuestions(doc, pending.questions), pending.questions.length)}>Hinzufügen</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
