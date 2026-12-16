
import HttpError from '../middleware/HttpError.js';

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export function isObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_PATTERN.test(value);
}

// Returns a new object that contains only the allowed keys present in `source`.
// Anything else (id, _id, createdAt, updatedAt, __v, ...) is silently ignored.
export function pick(source, allowedKeys) {
  const result = {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return result;
  }
  for (const key of allowedKeys) {
    if (Object.hasOwn(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
}

// Throws a 400 when an update contains none of the allowed fields.
export function requireSomeFields(update, allowedKeys) {
  if (Object.keys(update).length === 0) {
    throw new HttpError(400, `Provide at least one of: ${allowedKeys.join(', ')}`);
  }
}

// Parses an optional positive integer query parameter.
export function parsePositiveInt(raw, name, { fallback, max }) {
  if (raw === undefined) return fallback;

  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }

  const value = Number(raw);

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }

  if (max !== undefined && value > max) {
    throw new HttpError(400, `${name} must be at most ${max}`);
  }

  return value;
}
