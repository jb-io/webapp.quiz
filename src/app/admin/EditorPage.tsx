/** Edits a draft; nothing is stored before "Speichern". The preview is live. */
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';

import { checkAnswer, emptyAnswer, isAnswered } from '../../core/check.ts';
import { TEAMS } from '../../core/game.ts';
import { QUESTION_TYPES, TYPE_LABELS } from '../../core/labels.ts';
import { TEAM_GRADE, createQuestion } from '../../core/model.ts';
import type { Question, QuestionType } from '../../core/types.ts';
import { problemsOf } from '../../core/validate.ts';
import ImagePicker from '../components/ImagePicker.tsx';
import QuestionInput from '../questions/QuestionInput.tsx';
import { useStore } from '../state/StateProvider.tsx';
import TypeFields from './TypeFields.tsx';

export default function EditorPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { doc } = useStore();
  const [original] = useState<Question | null>(() => {
    if (id !== 'neu') return doc.questions.find((q) => q.id === id) ?? null;
    const type = params.get('typ') as QuestionType;
    return createQuestion(QUESTION_TYPES.includes(type) ? type : 'choice', params.get('team') === 'boys' ? 'boys' : 'girls');
  });
  if (!original) return <Navigate to="/verwaltung" replace />;
  return <Editor original={original} isNew={id === 'neu'} />;
}

function Editor({ original, isNew }: { original: Question; isNew: boolean }) {
  const { doc, update } = useStore();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(original);
  const patch = (change: Partial<Question>) => setDraft((d) => ({ ...d, ...change }) as Question);
  const problems = problemsOf(draft);
  const dirty = draft !== original;

  const save = () => {
    update((next) => {
      const at = next.questions.findIndex((q) => q.id === draft.id);
      if (at >= 0) next.questions[at] = draft;
      else next.questions.push(draft);
    });
    navigate('/verwaltung');
  };
  const cancel = () => {
    if (!dirty || confirm('Änderungen verwerfen?')) navigate('/verwaltung');
  };

  return (
    <main className="admin-page editor">
      <form className="panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <h1>{isNew ? 'Neue Frage' : 'Frage bearbeiten'}: {TYPE_LABELS[draft.type]}</h1>
        <div className="fields">
          <label>Team
            <select
              value={draft.team}
              onChange={(e) => {
                const team = e.target.value as Question['team'];
                patch({ team, ...(isNew ? { grade: TEAM_GRADE[team] } : {}) });
              }}
            >
              {TEAMS.map((t) => <option key={t} value={t}>{doc.teams[t]}</option>)}
            </select>
          </label>
          <label>Klasse
            <input type="number" min={1} max={13} value={draft.grade} onChange={(e) => patch({ grade: Math.min(13, Math.max(1, Number(e.target.value) || 1)) })} />
          </label>
          <label>Fach
            <input list="subjects" value={draft.subject} onChange={(e) => patch({ subject: e.target.value })} />
            <datalist id="subjects">{[...new Set(doc.questions.map((q) => q.subject))].filter(Boolean).sort().map((s) => <option key={s} value={s} />)}</datalist>
          </label>
        </div>
        <label>Frage
          <textarea rows={2} value={draft.prompt} onChange={(e) => patch({ prompt: e.target.value })} />
        </label>

        <TypeFields question={draft} patch={patch} />

        <label>Erklärung nach der Antwort (freiwillig)
          <textarea rows={2} value={draft.explanation} onChange={(e) => patch({ explanation: e.target.value })} />
        </label>
        {draft.type !== 'puzzle' && (
          <div className="row">
            <ImagePicker label={draft.image ? 'Bild ersetzen' : 'Bild zur Frage'} onPick={(image) => patch({ image })} />
            {draft.image && <><img className="thumb" src={draft.image} alt="" /><button type="button" className="btn" onClick={() => patch({ image: '' })}>Bild entfernen</button></>}
          </div>
        )}

        {problems.length > 0 && <ul className="problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        <div className="row end">
          <button type="button" className="btn" onClick={cancel}>Abbrechen</button>
          <button type="submit" className="btn strong">{problems.length > 0 ? 'Unfertig speichern' : 'Speichern'}</button>
        </div>
      </form>

      {problems.length === 0
        // Any change starts the preview afresh.
        ? <Preview key={JSON.stringify(draft)} question={draft} />
        : <aside className="preview-empty">Sobald die Frage vollständig ist, kannst du sie hier ausprobieren.</aside>}
    </main>
  );
}

function Preview({ question }: { question: Question }) {
  const [answer, setAnswer] = useState(() => emptyAnswer(question));
  const [result, setResult] = useState('');
  const seed = useMemo(() => Math.floor(Math.random() * 1e9), []);
  const check = () => {
    const verdict = checkAnswer(question, answer);
    setResult(verdict.correct ? 'Richtig!' : `Falsch. ${verdict.hint}`);
  };
  return (
    <aside className="preview game" data-team={question.team}>
      <div className="card">
        <div className="card-top"><span className="chip">Vorschau</span></div>
        <h1 className="prompt">{question.prompt}</h1>
        {question.image && <img className="question-image" src={question.image} alt="" />}
        <div className="answer-area">
          <QuestionInput question={question} answer={answer} seed={seed} onChange={(a) => { setAnswer(a); setResult(''); }} onSubmit={check} />
        </div>
        <div className="card-foot">
          <span className="grow" aria-live="polite">{result}</span>
          <button type="button" className="button primary" disabled={!isAnswered(question, answer)} onClick={check}>Prüfen</button>
        </div>
      </div>
    </aside>
  );
}
