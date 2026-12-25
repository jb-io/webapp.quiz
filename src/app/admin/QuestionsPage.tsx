import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { TEAMS, playableFor } from '../../core/game.ts';
import { QUESTION_TYPES, TYPE_HINTS, TYPE_LABELS } from '../../core/labels.ts';
import { duplicateQuestion } from '../../core/model.ts';
import type { Question, QuestionType, TeamId } from '../../core/types.ts';
import { problemsOf } from '../../core/validate.ts';
import { IconCopy, IconEdit, IconPlus, IconTrash } from '../components/Icons.tsx';
import { useStore } from '../state/StateProvider.tsx';

export default function QuestionsPage() {
  const { doc, update } = useStore();
  const navigate = useNavigate();
  const [team, setTeam] = useState<TeamId | ''>('');
  const [type, setType] = useState<QuestionType | ''>('');
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);

  const shown = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('de');
    return doc.questions.filter((q) => (!team || q.team === team)
      && (!type || q.type === type)
      // Pictures would match almost any text.
      && (!needle || JSON.stringify({ ...q, image: '', picture: '' }).toLocaleLowerCase('de').includes(needle)));
  }, [doc.questions, team, type, search]);

  const patch = (id: string, change: Partial<Question>) => update((draft) => {
    const question = draft.questions.find((q) => q.id === id);
    if (question) Object.assign(question, change);
  });
  const duplicate = (question: Question) => update((draft) => {
    draft.questions.splice(draft.questions.findIndex((q) => q.id === question.id) + 1, 0, duplicateQuestion(question));
  });
  const remove = (question: Question) => {
    if (confirm(`Diese Frage löschen?\n\n${question.prompt}`)) {
      update((draft) => { draft.questions = draft.questions.filter((q) => q.id !== question.id); });
    }
  };

  return (
    <main className="admin-page">
      <div className="tallies">
        {TEAMS.map((t) => (
          <div key={t} className="tally" data-team={t}>
            <strong>{playableFor(doc.questions, t).length}</strong>
            <span>Fragen für {doc.teams[t]}</span>
          </div>
        ))}
        <button type="button" className="btn strong" aria-expanded={adding} onClick={() => setAdding(!adding)}><IconPlus /> Neue Frage</button>
      </div>

      {adding && (
        <div className="type-grid">
          {QUESTION_TYPES.map((t) => (
            <button key={t} type="button" onClick={() => navigate(`/verwaltung/frage/neu?typ=${t}&team=${team || 'girls'}`)}>
              <strong>{TYPE_LABELS[t]}</strong>
              <span>{TYPE_HINTS[t]}</span>
            </button>
          ))}
        </div>
      )}

      <div className="filters">
        <select aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value as TeamId | '')}>
          <option value="">Beide Teams</option>
          {TEAMS.map((t) => <option key={t} value={t}>{doc.teams[t]}</option>)}
        </select>
        <select aria-label="Fragetyp" value={type} onChange={(e) => setType(e.target.value as QuestionType | '')}>
          <option value="">Alle Fragetypen</option>
          {QUESTION_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
        </select>
        <input type="search" placeholder="Suchen" aria-label="Suchen" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span className="soft">{shown.length} von {doc.questions.length}</span>
      </div>

      {shown.length === 0 && <p className="empty">Keine Frage passt zu dieser Auswahl.</p>}
      <ul className="question-list">
        {shown.map((question) => {
          const problems = problemsOf(question);
          return (
            <li key={question.id} data-team={question.team} className={question.active ? '' : 'inactive'}>
              <button type="button" className="question-main" onClick={() => navigate(`/verwaltung/frage/${question.id}`)}>
                <strong>{summaryOf(question)}</strong>
                <span className="soft">
                  {[doc.teams[question.team], `Klasse ${question.grade}`, TYPE_LABELS[question.type], question.subject].filter(Boolean).join(' · ')}
                </span>
                {problems.length > 0 && <span className="bad">Wird nicht gespielt: {problems[0]}</span>}
              </button>
              <label className="switch" title="Im Spiel verwenden">
                <input type="checkbox" checked={question.active} onChange={(e) => patch(question.id, { active: e.target.checked })} />
                <span>Aktiv</span>
              </label>
              <button type="button" className="btn icon" onClick={() => navigate(`/verwaltung/frage/${question.id}`)} aria-label="Bearbeiten" title="Bearbeiten"><IconEdit /></button>
              <button type="button" className="btn icon" onClick={() => duplicate(question)} aria-label="Duplizieren" title="Duplizieren"><IconCopy /></button>
              <button type="button" className="btn icon danger" onClick={() => remove(question)} aria-label="Löschen" title="Löschen"><IconTrash /></button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

/** "Rechne aus:" alone would look the same in every line. */
function summaryOf(question: Question): string {
  const detail = question.type === 'math' ? question.term : question.type === 'cloze' ? question.text : '';
  return [question.prompt || 'Ohne Text', detail].filter(Boolean).join(' ');
}
