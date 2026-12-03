import { type OrderDto, type OrderStatus } from '@orderhub/contracts';
import { type Prisma, type PrismaClient } from '#src/generated/prisma/client.js';
import type { OrderRepository } from '../application/ports.js';
import { type Order } from '../domain/order.js';

type DbOrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

const mapDbOrderToDto = (dbOrder: DbOrderWithItems): OrderDto => ({
  id: dbOrder.id,
  channel: dbOrder.channel,
  createdAt: dbOrder.createdAt.toISOString(),
  currency: dbOrder.currency as OrderDto['currency'],
  externalId: dbOrder.externalId,
  items: dbOrder.items.map((item) => ({ ...item })),
  status: dbOrder.status,
  totalCents: dbOrder.totalCents,
  version: dbOrder.version,
});

const isPrismaClient = (db: Prisma.TransactionClient): db is PrismaClient =>
  '$transaction' in db && typeof db.$transaction === 'function';

export class PrismaOrderRepository implements OrderRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  async add(input: Order): Promise<void> {
    const orderData: Prisma.OrderCreateManyInput = {
      id: input.id,
      tenantId: input.tenantId,
      channel: input.channel,
      externalId: input.externalId,
      status: input.status,
      totalCents: input.totalCents,
      currency: input.currency,
      version: input.version,
      createdAt: input.createdAt,
    };
    const itemsData: Prisma.OrderItemCreateManyInput[] = input.items.map((item) => ({
      orderId: input.id,
      sku: item.sku,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
    }));

    if (isPrismaClient(this.db)) {
      await this.db.$transaction([
        this.db.order.createMany({ data: [orderData] }),
        this.db.orderItem.createMany({ data: itemsData }),
      ]);
      return;
    }

    await this.db.order.createMany({ data: [orderData] });
    await this.db.orderItem.createMany({ data: itemsData });
  }

  async findById(tenantId: string, id: string): Promise<OrderDto | null> {
    const findFirstResponse = await this.db.order.findFirst({
      where: { id, tenantId },
      include: { items: true },
    });
    if (findFirstResponse) {
      return mapDbOrderToDto(findFirstResponse);
    }
    return null;
  }

  async list(
    tenantId: string,
    query: { status?: OrderStatus; limit: number; cursor?: string },
  ): Promise<{ items: OrderDto[]; nextCursor: string | null }> {
    const findManyResponse = await this.db.order.findMany({
      where: {
        tenantId: tenantId,
        ...(query.status && { status: query.status }),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...(query.cursor && { cursor: { id: query.cursor }, skip: 1 }),
      take: query.limit + 1,
      include: {
        items: true,
      },
    });
    const items = findManyResponse.slice(0, query.limit);
    const lastItem = items.at(-1);

    return {
      items: items.map(mapDbOrderToDto),
      nextCursor: findManyResponse.length > query.limit && lastItem ? lastItem.id : null,
    };
  }
}
