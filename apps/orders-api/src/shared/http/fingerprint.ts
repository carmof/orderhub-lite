import { fingerprintValue } from '#src/shared/idempotency/fingerprint.js';
import type { FastifyRequest } from 'fastify';

/**
 * Computes a deterministic SHA-256 request fingerprint for idempotency checks.
 *
 * Includes the HTTP method, matched route pattern, route params, and body so
 * identical payloads sent to different endpoints or route parameters do not collide.
 */
export function generateFingerprint(request: FastifyRequest): string {
  return fingerprintValue({
    method: request.method,
    route: request.routeOptions.url ?? request.url,
    params: request.params ?? null,
    body: request.body ?? null,
  });
}
