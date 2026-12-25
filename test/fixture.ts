/**
 * Neutral demo questions for tests and the pictures of the README. The real
 * question sets are not part of the repository.
 */
import { normalizeDoc } from '../src/core/model.ts';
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
];

/** `copies` times all types for each team. */
export function demoDoc(copies = 3): QuizDoc {
  const questions = [{ team: 'girls', grade: 2 }, { team: 'boys', grade: 6 }].flatMap((base) =>
    Array.from({ length: copies }, (_, copy) => TEMPLATES.map((t, i) => ({ ...base, ...t, id: `demo-${base.team}-${copy}-${i}` }))).flat());
  return normalizeDoc({ questions });
}
