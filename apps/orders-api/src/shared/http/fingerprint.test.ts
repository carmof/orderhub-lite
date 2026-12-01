import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { generateFingerprint } from './fingerprint.js';

describe('generateFingerprint', () => {
  it('returns identical fingerprints for equivalent payloads regardless of key order', async () => {
    const app = Fastify();
    app.post('/webhooks/:channel/orders', (request, reply) => {
      return reply.send({ fingerprint: generateFingerprint(request) });
    });

    const resA = await app.inject({
      method: 'POST',
      url: '/webhooks/shopify/orders',
      payload: { customerId: 'c1', items: [{ sku: 'SKU-1', qty: 2 }] },
    });
    const resB = await app.inject({
      method: 'POST',
      url: '/webhooks/shopify/orders',
      payload: { items: [{ qty: 2, sku: 'SKU-1' }], customerId: 'c1' },
    });

    const bodyA = resA.json<{ fingerprint: string }>();
    const bodyB = resB.json<{ fingerprint: string }>();

    expect(bodyA.fingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(bodyA.fingerprint).toBe(bodyB.fingerprint);
  });

  it('distinguishes requests across different routes, params, methods, or bodies', async () => {
    const app = Fastify();
    app.post('/webhooks/:channel/orders', (request, reply) =>
      reply.send({ fingerprint: generateFingerprint(request) }),
    );
    app.post('/orders', (request, reply) =>
      reply.send({ fingerprint: generateFingerprint(request) }),
    );
    app.put('/orders', (request, reply) =>
      reply.send({ fingerprint: generateFingerprint(request) }),
    );

    const payload = { customerId: 'c1', amount: 100 };

    const webhookShopify = await app.inject({
      method: 'POST',
      url: '/webhooks/shopify/orders',
      payload,
    });
    const webhookAmazon = await app.inject({
      method: 'POST',
      url: '/webhooks/amazon/orders',
      payload,
    });
    const ordersPost = await app.inject({
      method: 'POST',
      url: '/orders',
      payload,
    });
    const ordersPut = await app.inject({
      method: 'PUT',
      url: '/orders',
      payload,
    });
    const ordersDifferentBody = await app.inject({
      method: 'POST',
      url: '/orders',
      payload: { customerId: 'c1', amount: 200 },
    });

    const hashes = new Set([
      webhookShopify.json<{ fingerprint: string }>().fingerprint,
      webhookAmazon.json<{ fingerprint: string }>().fingerprint,
      ordersPost.json<{ fingerprint: string }>().fingerprint,
      ordersPut.json<{ fingerprint: string }>().fingerprint,
      ordersDifferentBody.json<{ fingerprint: string }>().fingerprint,
    ]);

    expect(hashes.size).toBe(5);
  });
});
