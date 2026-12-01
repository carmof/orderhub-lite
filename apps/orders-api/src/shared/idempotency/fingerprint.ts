import { createHash } from 'node:crypto';

function canonicalize(value: unknown): unknown {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (typeof (value as { toJSON?: unknown }).toJSON === 'function') {
    return canonicalize((value as { toJSON: () => unknown }).toJSON());
  }

  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }

  const record = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(record).sort()) {
    sorted[key] = canonicalize(record[key]);
  }
  return sorted;
}

/**
 * Computes a deterministic SHA-256 hex digest for any JSON-serializable value.
 *
 * Object keys are sorted recursively so semantically equivalent objects with
 * different key insertion orders produce identical fingerprints.
 */
export function fingerprintValue(value: unknown): string {
  const raw: unknown = JSON.stringify(canonicalize(value));
  const serialized = typeof raw === 'string' ? raw : '';
  return createHash('sha256').update(serialized).digest('hex');
}
