/**
 * Frame of the admin area. Once the quiz is finalised it asks for the PIN.
 * "Unlocked" lives only in this component: leaving the area locks it again (A8).
 */
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { opensLock } from '../../core/pin.ts';
import { IconBack, IconLock } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function AdminLayout() {
  const { doc, saveFailed } = useStore();
  const [unlocked, setUnlocked] = useState(() => doc.lock === null);

  if (doc.lock && !unlocked) return <PinGate onOpen={() => setUnlocked(true)} />;

  return (
    <div className="admin">
      <header className="admin-head">
        <Link to="/" className="btn"><IconBack /> Zum Spiel</Link>
        <nav>
          <NavLink to="/verwaltung" end>Fragen</NavLink>
          <NavLink to="/verwaltung/wahrheit">Wahrheit</NavLink>
          <NavLink to="/verwaltung/quiz">Quiz &amp; PIN</NavLink>
          <NavLink to="/verwaltung/daten">Daten</NavLink>
        </nav>
        <span className={`status ${doc.lock ? 'final' : ''}`}>{doc.lock ? <><IconLock /> Finalisiert</> : 'Entwurf'}</span>
      </header>
      {saveFailed && (
        <p className="alert">
          Der Browser konnte die letzte Änderung nicht speichern, vermutlich ist der Speicher voll.
          Exportiere das Quiz unter „Daten“ und verwende weniger oder kleinere Bilder.
        </p>
      )}
      <Outlet />
    </div>
  );
}

const TRIES_BEFORE_PAUSE = 5;
const PAUSE_MS = 30_000;

function PinGate({ onOpen }: { onOpen: () => void }) {
  const { doc } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [misses, setMisses] = useState(0);
  const [paused, setPaused] = useState(false);

  const check = () => {
    if (paused || !doc.lock) return;
    if (opensLock(doc.lock, pin)) {
      onOpen();
      return;
    }
    setPin('');
    if ((misses + 1) % TRIES_BEFORE_PAUSE === 0) {
      setError('Zu viele Versuche. Warte 30 Sekunden.');
      setPaused(true);
      setTimeout(() => { setPaused(false); setError(''); }, PAUSE_MS);
    } else {
      setError('Die PIN stimmt nicht.');
    }
    setMisses(misses + 1);
  };

  return (
    <main className="gate">
      <form onSubmit={(e) => { e.preventDefault(); check(); }}>
        <IconLock width={40} height={40} />
        <h1>Verwaltung</h1>
        <p>Das Quiz ist finalisiert. Gib die PIN ein, um Fragen zu sehen und zu ändern.</p>
        <input
          type="password" inputMode="none" autoComplete="off" maxLength={8} autoFocus aria-label="PIN"
          value={pin} disabled={paused} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
        <p className="bad" role="alert">{error}</p>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((key) => (
            <button key={key} type="button" disabled={paused} onClick={() => setPin((pin + key).slice(0, 8))}>{key}</button>
          ))}
          <button type="button" disabled={paused} onClick={() => setPin('')}>C</button>
          <button type="button" disabled={paused} onClick={() => setPin(`${pin}0`.slice(0, 8))}>0</button>
          <button type="submit" className="ok" disabled={paused || pin.length < 4}>OK</button>
        </div>
        <Link to="/">Zurück zum Spiel</Link>
      </form>
    </main>
  );
}
