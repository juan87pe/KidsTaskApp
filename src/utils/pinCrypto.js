/**
 * Utilidades criptográficas en cliente para el PIN parental (Web Crypto API).
 */

export function generateSalt(length = 16) {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 18);
}

/**
 * Calcula un hash SHA-256 con salt de un PIN de 4 dígitos usando Web Crypto API.
 */
export async function hashPin(pin, salt) {
  const input = `${salt}:${String(pin)}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback determinístico únicamente si el entorno no expone crypto.subtle
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
}

export async function verifyPinHash(pin, expectedHash, salt) {
  if (!expectedHash || !salt) return false;
  const computed = await hashPin(pin, salt);
  return computed === expectedHash;
}
