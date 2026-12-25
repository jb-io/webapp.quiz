/** Is a question complete enough to be played? Messages are shown in the editor. */
import { gapWords } from './board.ts';
import { parseNumber } from './check.ts';
import type { Question } from './types.ts';

export function problemsOf(question: Question): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) problems.push(message); };
  const filled = (list: string[]) => list.every((s) => s.trim() !== '');

  need(question.prompt.trim() !== '', 'Die Frage fehlt.');

  switch (question.type) {
    case 'choice': {
      const texts = question.answers.map((a) => a.text.trim());
      const correct = question.answers.filter((a) => a.correct).length;
      need(texts.length >= 2, 'Mindestens zwei Antworten angeben.');
      need(filled(texts), 'Eine Antwort ist leer.');
      need(new Set(texts).size === texts.length, 'Zwei Antworten sind gleich.');
      need(correct > 0, 'Keine Antwort ist als richtig markiert.');
      need(question.multiple || correct <= 1, 'Bei Einfachauswahl darf nur eine Antwort richtig sein.');
      break;
    }
    case 'math':
      need(parseNumber(question.answer) !== null, 'Das Ergebnis muss eine Zahl sein, z. B. 12, 2,5 oder 3/4.');
      break;
    case 'estimate':
      need(question.min < question.max, 'Der kleinste Wert muss unter dem größten liegen.');
      need(question.answer >= question.min && question.answer <= question.max, 'Die Lösung liegt außerhalb des Bereichs.');
      need(question.step > 0, 'Die Schrittweite muss größer als 0 sein.');
      need(question.tolerance >= 0, 'Die Toleranz darf nicht negativ sein.');
      need(question.step <= Math.max(question.tolerance * 2, 1), 'Mit dieser Schrittweite ist die Lösung nicht erreichbar.');
      break;
    case 'match': {
      const left = question.pairs.map((p) => p.left.trim());
      const right = question.pairs.map((p) => p.right.trim());
      need(left.length >= 2, 'Mindestens zwei Paare angeben.');
      need(filled([...left, ...right]), 'Ein Paar ist unvollständig.');
      break;
    }
    case 'sort': {
      const items = question.groups.flatMap((g) => g.items.map((i) => i.trim()));
      need(question.groups.length >= 2, 'Mindestens zwei Gruppen angeben.');
      need(filled(question.groups.map((g) => g.name)), 'Eine Gruppe hat keinen Namen.');
      need(question.groups.every((g) => g.items.length > 0), 'Eine Gruppe ist leer.');
      need(filled(items), 'Ein Begriff ist leer.');
      need(new Set(items).size === items.length, 'Ein Begriff kommt doppelt vor.');
      break;
    }
    case 'order':
      need(question.items.length >= 3, 'Mindestens drei Begriffe angeben.');
      need(filled(question.items), 'Ein Begriff ist leer.');
      need(new Set(question.items.map((i) => i.trim())).size === question.items.length, 'Ein Begriff kommt doppelt vor.');
      break;
    case 'cloze':
      need(gapWords(question.text).length > 0, 'Mindestens ein Wort in [eckige Klammern] setzen.');
      need(filled(question.extras), 'Ein zusätzliches Wort ist leer.');
      need(!question.extras.some((e) => gapWords(question.text).includes(e.trim())), 'Ein zusätzliches Wort ist zugleich eine Lösung.');
      break;
    case 'word':
      need(/^\p{L}{3,14}$/u.test(question.word.trim()), 'Das Lösungswort braucht 3 bis 14 Buchstaben, ohne Leerzeichen.');
      break;
    case 'puzzle':
      need(question.picture !== '', 'Es ist kein Bild gewählt.');
      break;
    case 'truefalse':
      break;
  }
  return problems;
}

export function isPlayable(question: Question): boolean {
  return question.active && problemsOf(question).length === 0;
}
