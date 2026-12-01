import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const queryRawMock = vi.fn();
const disconnectMock = vi.fn();

vi.mock('./shared/db/prisma.js', () => ({
  createPrisma: () => ({
    $queryRaw: queryRawMock,
    $disconnect: disconnectMock,
  }),
}));

vi.mock('./modules/orders/index.js', () => ({
  createOrdersModule: () => ({
    name: 'orders',
    api: () => {},
  }),
}));

const { buildDeps } = await import('./composition.js');

const TEST_CONFIG = {
  DATABASE_URL: 'postgres://localhost/test',
  LOG_LEVEL: 'info' as const,
  NODE_ENV: 'test' as const,
  PORT: 3000,
};

describe('buildDeps readiness', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    queryRawMock.mockReset();
    disconnectMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves when the database probe succeeds before the timeout', async () => {
    queryRawMock.mockResolvedValueOnce([{ '?column?': 1 }]);
    const deps = buildDeps(TEST_CONFIG);

    await expect(deps.readiness()).resolves.toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects when the database probe hangs past the readiness timeout', async () => {
    queryRawMock.mockReturnValueOnce(new Promise(() => {}));
    const deps = buildDeps(TEST_CONFIG);

    const check = deps.readiness();
    const expectation = expect(check).rejects.toThrow(
      'Database readiness check timed out after 2500ms',
    );

    await vi.advanceTimersByTimeAsync(2_500);
    await expectation;
  });
});
