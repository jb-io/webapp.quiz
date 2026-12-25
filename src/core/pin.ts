/**
 * PIN for the finalised quiz. It keeps children out of the answers — it is
 * not protection against someone who opens the developer tools: everything
 * lives in the browser (Architecture.md, A8). Hence a plain hash without
 * crypto.subtle, which does not exist on http:// addresses in the home network.
 */
import type { Lock } from './types.ts';

export function isValidPin(pin: string): boolean {
  return /^\d{4,8}$/.test(pin);
}

export function createLock(pin: string): Lock {
  if (!isValidPin(pin)) throw new Error('Die PIN braucht 4 bis 8 Ziffern.');
  const salt = Math.random().toString(36).slice(2, 12);
  return { salt, hash: digest(salt, pin) };
}

export function opensLock(lock: Lock, pin: string): boolean {
  return digest(lock.salt, pin) === lock.hash;
}

/** cyrb53, repeated so the PIN cannot simply be read from an exported file. */
function digest(salt: string, pin: string): string {
  let value = `${salt}:${pin}`;
  for (let i = 0; i < 500; i += 1) value = `${cyrb53(value + salt)}`;
  return value;
}

function cyrb53(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
