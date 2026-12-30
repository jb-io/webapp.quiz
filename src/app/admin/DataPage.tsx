import { useState } from 'react';

import { emptyDoc } from '../../core/model.ts';
import { exportJson } from '../../core/storage.ts';
import ImportButton from '../components/ImportButton.tsx';
import { IconDownload, IconTrash } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

/** The standalone file only exists next to a built app on a server. */
const HAS_STANDALONE = import.meta.env.PROD && location.protocol.startsWith('http');

export default function DataPage() {
  const { doc, replace, resetProgress } = useStore();
  const [note, setNote] = useState('');
  const report = setNote;

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportJson(doc)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `teamquiz-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    report('Datei heruntergeladen.');
  };

  return (
    <main className="admin-page">
      <section className="panel">
        <h1>Fragensets</h1>
        <p className="soft">
          Alle Fragen liegen nur in diesem Browser. Exportiere sie als JSON-Datei, um sie zu sichern oder auf ein
          anderes Gerät zu bringen, zum Beispiel vom PC auf das Tablet. Namen, Einstellungen und PIN wandern mit;
          beim Hinzufügen zu einem bestehenden Quiz nur die Fragen.
        </p>
        <div className="row">
          <button type="button" className="btn strong" onClick={download}><IconDownload /> Fragenset exportieren</button>
          <ImportButton className="btn" label="Fragenset importieren" onDone={report} />
        </div>
        {note && <p className="good" role="status">{note}</p>}
      </section>

      {HAS_STANDALONE && (
        <section className="panel">
          <h1>Ohne Internet spielen</h1>
          <p className="soft">
            Diese Seite funktioniert nach dem ersten Besuch auch offline. Für einen Windows-PC gibt es zusätzlich das
            ganze Quiz als einzelne Datei: herunterladen, doppelklicken, Fragenset importieren, spielen.
          </p>
          <div className="row"><a className="btn" href="./teamquiz-offline.html" download><IconDownload /> Offline-Datei herunterladen</a></div>
        </section>
      )}

      <section className="panel">
        <h1>Zurücksetzen</h1>
        <div className="row">
          <button
            type="button" className="btn danger"
            onClick={() => { if (confirm('Level, Siege und Abzeichen aller Teams und den Rekord bei „Zwei Lügen, eine Wahrheit“ löschen?')) { resetProgress(); report('Spielstände gelöscht.'); } }}
          >
            <IconTrash /> Level und Abzeichen
          </button>
          <button
            type="button" className="btn danger"
            onClick={() => { if (confirm('Alle Fragen löschen? Auch Namen, Einstellungen und PIN werden zurückgesetzt.')) { replace(emptyDoc()); report('Das Quiz ist leer.'); } }}
          >
            <IconTrash /> Ganzes Quiz
          </button>
        </div>
      </section>
    </main>
  );
}
