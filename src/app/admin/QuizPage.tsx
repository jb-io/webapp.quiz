import { useState } from 'react';
import type { FormEvent } from 'react';

import { TEAMS, playableFor } from '../../core/game.ts';
import { createLock, isValidPin } from '../../core/pin.ts';
import { problemsOf } from '../../core/validate.ts';
import { IconLock, IconUnlock } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function QuizPage() {
  const { doc, update } = useStore();
  const [title, setTitle] = useState(doc.title);
  const [teams, setTeams] = useState(doc.teams);
  const [saved, setSaved] = useState(false);

  const save = (event: FormEvent) => {
    event.preventDefault();
    update((draft) => {
      draft.title = title.trim() || draft.title;
      for (const t of TEAMS) draft.teams[t] = teams[t].trim() || draft.teams[t];
    });
    setSaved(true);
  };

  return (
    <main className="admin-page">
      <form className="panel" onSubmit={save} onChange={() => setSaved(false)}>
        <h1>Namen</h1>
        <label>Titel<input value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} /></label>
        <div className="fields">
          {TEAMS.map((t) => (
            <label key={t}>{t === 'boys' ? 'Blaues Team' : 'Pinkes Team'}
              <input value={teams[t]} maxLength={16} onChange={(e) => setTeams({ ...teams, [t]: e.target.value })} />
            </label>
          ))}
        </div>
        <div className="row end">{saved && <span className="good">Gespeichert</span>}<button type="submit" className="btn strong">Speichern</button></div>
      </form>
      <LockPanel />
    </main>
  );
}

function LockPanel() {
  const { doc, update } = useStore();
  const [pin, setPin] = useState('');
  const [repeat, setRepeat] = useState('');
  const [note, setNote] = useState('');
  const unfinished = doc.questions.filter((q) => problemsOf(q).length > 0).length;
  const [boys, girls] = TEAMS.map((t) => playableFor(doc.questions, t).length);
  const mismatch = repeat.length >= pin.length && repeat !== pin;

  const lock = (event: FormEvent) => {
    event.preventDefault();
    update((draft) => { draft.lock = createLock(pin); });
    setNote(doc.lock ? 'Die neue PIN gilt ab sofort.' : 'Finalisiert. Sobald du die Verwaltung verlässt, braucht man die PIN.');
    setPin('');
    setRepeat('');
  };
  const unlock = () => {
    if (!confirm('Finalisierung aufheben? Dann kommt jeder ohne PIN an die Fragen.')) return;
    update((draft) => { draft.lock = null; });
    setNote('Das Quiz ist wieder ein Entwurf.');
  };

  return (
    <form className="panel" onSubmit={lock}>
      <h1>{doc.lock ? 'Quiz ist finalisiert' : 'Quiz finalisieren'}</h1>
      <p className="soft">
        {doc.lock
          ? 'Fragen und Lösungen sind nur mit PIN erreichbar. Gespielt werden kann ohne.'
          : 'Wenn alle Fragen stehen, sperrst du die Verwaltung mit einer PIN. Spielen geht weiterhin ohne.'}
      </p>
      {unfinished > 0 && <p className="bad">{unfinished === 1 ? 'Eine Frage ist' : `${unfinished} Fragen sind`} unvollständig und wird nicht gespielt.</p>}
      {boys !== girls && <p className="bad">Die Teams haben unterschiedlich viele Fragen ({boys} und {girls}). Gespielt werden höchstens {Math.min(boys, girls)} pro Team.</p>}
      <div className="fields">
        <label>{doc.lock ? 'Neue PIN' : 'PIN'} (4 bis 8 Ziffern)
          <input type="password" inputMode="numeric" autoComplete="new-password" maxLength={8} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
        </label>
        <label>PIN wiederholen
          <input type="password" inputMode="numeric" autoComplete="new-password" maxLength={8} value={repeat} onChange={(e) => setRepeat(e.target.value.replace(/\D/g, ''))} />
        </label>
      </div>
      {mismatch && repeat !== '' && <p className="bad">Die beiden PINs sind verschieden.</p>}
      {note && <p className="good" role="status">{note}</p>}
      <div className="row end">
        {doc.lock && <button type="button" className="btn" onClick={unlock}><IconUnlock /> Finalisierung aufheben</button>}
        <button type="submit" className="btn strong" disabled={!isValidPin(pin) || pin !== repeat}><IconLock /> {doc.lock ? 'PIN ändern' : 'Finalisieren'}</button>
      </div>
    </form>
  );
}
