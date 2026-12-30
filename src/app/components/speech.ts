/** Reads questions aloud — helps second graders, uses the voices of the device. */
import { boardOf, isBoardQuestion } from '../../core/board.ts';
import type { Question } from '../../core/types.ts';

export const canSpeak = typeof speechSynthesis !== 'undefined';

export function speak(question: Question): void {
  say(partsOf(question));
}

export function say(parts: string[]): void {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const text = parts.join('. ').replace(/\p{Extended_Pictographic}\uFE0F?/gu, '');
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  utterance.rate = 0.9;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('de'));
  // Online voices fall silent without a network.
  const voice = voices.find((v) => v.localService) ?? voices[0];
  if (voice) utterance.voice = voice;
  speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (canSpeak) speechSynthesis.cancel();
}

function partsOf(question: Question): string[] {
  const parts = [question.prompt];
  if (question.type === 'choice') parts.push(...question.answers.map((a) => a.text));
  if (question.type === 'math' && question.term) {
    parts.push(question.term.replaceAll('·', ' mal ').replaceAll('+', ' plus ').replaceAll('−', ' minus '));
  }
  if (question.type === 'cloze') parts.push(question.text.replace(/\[[^\]]*\]/g, ' … '));
  if (isBoardQuestion(question) && (question.type === 'sort' || question.type === 'match')) {
    parts.push(...boardOf(question).zones.map((z) => z.label));
  }
  if (question.type === 'wordsearch' && !question.hard) parts.push(...question.words);
  return parts;
}
