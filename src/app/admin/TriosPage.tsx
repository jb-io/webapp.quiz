/** Rounds of "Zwei Lügen, eine Wahrheit". Every change is stored at once. */
import { createTrio } from '../../core/model.ts';
import { TRUTH_ROUNDS, playableTrios } from '../../core/truth.ts';
import type { Trio } from '../../core/types.ts';
import { trioProblems } from '../../core/validate.ts';
import { IconPlus, IconTrash } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function TriosPage() {
  const { doc, update } = useStore();
  const patch = (id: string, change: Partial<Trio>) => update((draft) => {
    const trio = draft.trios.find((t) => t.id === id);
    if (trio) Object.assign(trio, change);
  });
  const remove = (trio: Trio) => {
    if (confirm(`Diese Runde löschen?\n\n${trio.truth}`)) {
      update((draft) => { draft.trios = draft.trios.filter((t) => t.id !== trio.id); });
    }
  };
  const playable = playableTrios(doc.trios).length;

  return (
    <main className="admin-page">
      <div className="tallies">
        <div className="tally"><strong>{playable}</strong><span>{playable === 1 ? 'Runde' : 'Runden'} für alle zusammen</span></div>
        <button type="button" className="btn strong" onClick={() => update((draft) => { draft.trios.unshift(createTrio()); })}><IconPlus /> Neue Runde</button>
      </div>
      <p className="soft">
        Drei ähnliche Sätze, nur einer ist wahr. Pro Spiel kommen bis zu {TRUTH_ROUNDS} Runden dran, die Reihenfolge wird gemischt.
        Änderungen werden sofort gespeichert.
      </p>
      {doc.trios.length === 0 && <p className="empty">Noch keine Runden. Lege eine an oder importiere ein Set unter „Daten“.</p>}
      {doc.trios.map((trio) => {
        const [problem] = trioProblems(trio);
        return (
          <section key={trio.id} className="panel trio">
            <label className="truth-field">Wahr<input value={trio.truth} onChange={(e) => patch(trio.id, { truth: e.target.value })} /></label>
            {trio.lies.map((lie, i) => (
              <label key={i} className="lie-field">Gelogen
                <input value={lie} onChange={(e) => patch(trio.id, { lies: trio.lies.map((old, at) => (at === i ? e.target.value : old)) })} />
              </label>
            ))}
            <div className="fields">
              <label>Thema<input value={trio.topic} onChange={(e) => patch(trio.id, { topic: e.target.value })} /></label>
              <label className="wide">Erklärung (freiwillig)<input value={trio.explanation} onChange={(e) => patch(trio.id, { explanation: e.target.value })} /></label>
            </div>
            <div className="row end">
              {problem && <span className="bad grow">Wird nicht gespielt: {problem}</span>}
              <button type="button" className="btn danger" onClick={() => remove(trio)}><IconTrash /> Löschen</button>
            </div>
          </section>
        );
      })}
    </main>
  );
}
