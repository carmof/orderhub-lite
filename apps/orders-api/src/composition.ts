import type { AppDeps } from './app.js';
import type { Config } from './config.js';
import { createHealthCheckModule } from './modules/health/index.js';
import { createOrdersModule } from './modules/orders/index.js';
import { createPrisma } from './shared/db/prisma.js';
import type { Infra } from './shared/infra.js';
import type { ServiceModule } from './shared/module.js';

const READINESS_TIMEOUT_MS = 2_500;

async function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(message));
    }, ms);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

function buildInfra(config: Config): Infra {
  const prismaDb = createPrisma(config.DATABASE_URL);

  return {
    prismaDb,
    readiness: async () => {
      await withTimeout(
        prismaDb.$queryRaw`SELECT 1`,
        READINESS_TIMEOUT_MS,
        `Database readiness check timed out after ${String(READINESS_TIMEOUT_MS)}ms`,
      );
    },
    dispose: () => prismaDb.$disconnect(),
  };
}

export function buildDeps(config: Config): AppDeps {
  const infra = buildInfra(config);
  const ordersModule = createOrdersModule({ infra });
  const healthCheckModule = createHealthCheckModule({ readiness: infra.readiness });
  const modules: ServiceModule[] = [healthCheckModule, ordersModule];

  return {
    config,
    modules,
    dispose: async () => {
      for (const m of [...modules].reverse()) await m.close?.();
      await infra.dispose();
    },
    readiness: async () => {
      await infra.readiness();
    },
  };
}
