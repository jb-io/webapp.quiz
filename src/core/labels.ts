/** German display names, shared by the game and the admin area. */
import type { QuestionType } from './types.ts';

export const TYPE_LABELS: Record<QuestionType, string> = {
  choice: 'Auswahl',
  truefalse: 'Stimmt das?',
  math: 'Rechnen',
  estimate: 'Schätzen',
  match: 'Zuordnen',
  sort: 'Einsortieren',
  order: 'Reihenfolge',
  cloze: 'Lückentext',
  word: 'Buchstabensalat',
  puzzle: 'Puzzle',
  spot: 'Fehlerbild',
  wordsearch: 'Suchsel',
};

export const TYPE_HINTS: Record<QuestionType, string> = {
  choice: 'Eine oder mehrere Antworten antippen',
  truefalse: 'Eine Behauptung: wahr oder falsch',
  math: 'Ergebnis über ein Tastenfeld eingeben',
  estimate: 'Zahl mit dem Schieberegler treffen',
  match: 'Passende Paare per Drag & Drop',
  sort: 'Begriffe in Gruppen ziehen',
  order: 'Begriffe in die richtige Folge bringen',
  cloze: 'Wörter in einen Text ziehen',
  word: 'Buchstaben zum Lösungswort ordnen',
  puzzle: 'Ein Bild aus Teilen zusammensetzen',
  spot: 'Unterschiede zwischen zwei Bildern finden',
  wordsearch: 'Versteckte Wörter im Buchstabengitter finden',
};

export const QUESTION_TYPES = Object.keys(TYPE_LABELS) as QuestionType[];
