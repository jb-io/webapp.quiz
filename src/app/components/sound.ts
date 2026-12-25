/** Short synthesised sounds — no audio files, nothing to load. */
let context: AudioContext | null = null;

function tone(frequency: number, at: number, length: number, type: OscillatorType, volume = 0.12) {
  if (!context) return;
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

export type Sound = 'right' | 'wrong' | 'joker' | 'fanfare';

export function play(sound: Sound, enabled: boolean): void {
  if (!enabled) return;
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    return; // no audio device — the game works without
  }
  if (sound === 'right') [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle'));
  if (sound === 'wrong') [220, 165].forEach((f, i) => tone(f, i * 0.14, 0.24, 'sawtooth', 0.06));
  if (sound === 'joker') [440, 880, 1320].forEach((f, i) => tone(f, i * 0.06, 0.18, 'square', 0.05));
  if (sound === 'fanfare') [523, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, i * 0.15, 0.35, 'triangle'));
}
