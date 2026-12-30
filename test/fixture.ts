/**
 * Neutral demo questions for tests and the pictures of the README. The real
 * question sets are not part of the repository.
 */
import { TEAMS, TEAM_GRADE, normalizeDoc } from '../src/core/model.ts';
import type { QuizDoc } from '../src/core/types.ts';

const TEMPLATES = [
  {
    type: 'choice', subject: 'Farben', prompt: 'Welche Farbe entsteht aus Blau und Gelb?', explanation: 'Blau und Gelb mischen sich zu Grün.',
    answers: [{ text: 'Grün', correct: true }, { text: 'Rot' }, { text: 'Lila' }, { text: 'Orange' }],
  },
  {
    type: 'choice', subject: 'Formen', prompt: 'Welche Formen haben Ecken?', multiple: true,
    answers: [{ text: 'Dreieck', correct: true }, { text: 'Quadrat', correct: true }, { text: 'Kreis' }, { text: 'Oval' }],
  },
  { type: 'truefalse', subject: 'Formen', prompt: 'Ein Würfel hat sechs Flächen.', correct: true },
  { type: 'math', subject: 'Mathe', prompt: 'Rechne aus:', term: '4 · 4', answer: '16' },
  { type: 'estimate', subject: 'Zeit', prompt: 'Wie viele Tage hat ein Jahr?', min: 100, max: 600, step: 5, answer: 365, tolerance: 25, unit: 'Tage' },
  { type: 'match', subject: 'Zahlen', prompt: 'Was gehört zusammen?', pairs: [{ left: 'eins', right: '1' }, { left: 'zwei', right: '2' }, { left: 'drei', right: '3' }] },
  { type: 'sort', subject: 'Zahlen', prompt: 'Gerade oder ungerade?', groups: [{ name: 'Gerade', items: ['2', '8'] }, { name: 'Ungerade', items: ['3', '7'] }] },
  { type: 'order', subject: 'Zahlen', prompt: 'Ordne von klein nach groß.', items: ['Maus', 'Katze', 'Pferd', 'Blauwal'] },
  { type: 'cloze', subject: 'Deutsch', prompt: 'Setze die Wörter ein.', text: 'Morgens geht die [Sonne] auf, abends kommt der [Mond].', extras: ['Regen'] },
  { type: 'word', subject: 'Deutsch', prompt: 'Womit sperrt man eine Tür auf?', word: 'SCHLÜSSEL' },
  { type: 'puzzle', subject: 'Bilder', prompt: 'Setze das Bild zusammen!', picture: 'dino', size: 3 },
  { type: 'spot', subject: 'Bilder', prompt: 'Finde die Unterschiede!', scene: 'farm', count: 5 },
  { type: 'wordsearch', subject: 'Farben', prompt: 'Finde alle Farben!', words: ['BLAU', 'GELB', 'ORANGE', 'BRAUN'] },
];

const TRIOS = [
  { id: 'demo-t1', topic: 'Formen', truth: 'Ein Dreieck hat drei Ecken.', lies: ['Ein Dreieck hat vier Ecken.', 'Ein Dreieck hat keine Ecken.'], explanation: 'Drei Ecken und drei Seiten.' },
  { id: 'demo-t2', topic: 'Zeit', truth: 'Eine Stunde hat 60 Minuten.', lies: ['Eine Stunde hat 100 Minuten.', 'Eine Stunde hat 24 Minuten.'] },
  { id: 'demo-t3', topic: 'Farben', truth: 'Blau und Gelb ergeben Grün.', lies: ['Blau und Gelb ergeben Rot.', 'Blau und Gelb ergeben Lila.'] },
];

/** `copies` times all types for each of the three teams. */
export function demoDoc(copies = 3): QuizDoc {
  const questions = TEAMS.map((team) => ({ team, grade: TEAM_GRADE[team] })).flatMap((base) =>
    Array.from({ length: copies }, (_, copy) => TEMPLATES.map((t, i) => ({ ...base, ...t, id: `demo-${base.team}-${copy}-${i}` }))).flat());
  return normalizeDoc({ questions, trios: TRIOS });
}
