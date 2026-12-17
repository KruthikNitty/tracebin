import { createHash } from 'node:crypto';

export const sha256 = (value) => createHash('sha256').update(value).digest('hex');

/** Replaces the parts of a message that change between occurrences. */
export const normalise = (message) =>
  message
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>')
    .replace(/\b[0-9a-f]{24}\b/gi, '<id>')
    .replace(/\d+/g, '<n>');

/** Same error type + message shape + code location = same issue. */
export function fingerprint({ name, message, stack = '' }) {
  const frame = stack.split('\n').find((line) => line.trim().startsWith('at ')) || '';
  const location = frame.trim().replace(/:\d+:\d+/, '');
  return sha256([name, normalise(message), location].join('|'));
}
