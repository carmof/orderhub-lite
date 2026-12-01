import { describe, expect, it } from 'vitest';
import { fingerprintValue } from './fingerprint.js';

describe('fingerprintValue', () => {
  it('produces the same SHA-256 hex digest regardless of object key order', () => {
    const first = {
      channel: 'web',
      items: [
        { sku: 'A1', quantity: 2 },
        { sku: 'B2', quantity: 1 },
      ],
      meta: { source: 'checkout', retry: false },
    };
    const reordered = {
      meta: { retry: false, source: 'checkout' },
      items: [
        { quantity: 2, sku: 'A1' },
        { quantity: 1, sku: 'B2' },
      ],
      channel: 'web',
    };

    const hashA = fingerprintValue(first);
    const hashB = fingerprintValue(reordered);

    expect(hashA).toMatch(/^[a-f0-9]{64}$/);
    expect(hashA).toBe(hashB);
  });

  it('produces different digests when values or array order differ', () => {
    const base = fingerprintValue({
      items: [1, 2],
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });

    expect(
      fingerprintValue({ items: [2, 1], createdAt: new Date('2026-01-01T00:00:00.000Z') }),
    ).not.toBe(base);
    expect(
      fingerprintValue({ items: [1, 2], createdAt: new Date('2026-01-02T00:00:00.000Z') }),
    ).not.toBe(base);
  });

  it('handles null and undefined safely', () => {
    expect(fingerprintValue(null)).toMatch(/^[a-f0-9]{64}$/);
    expect(fingerprintValue(undefined)).toMatch(/^[a-f0-9]{64}$/);
    expect(fingerprintValue(undefined)).not.toBe(fingerprintValue(null));
  });
});
