import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('orders') private readonly ordersQueue: Queue,
  ) {}

  async create(description: string) {
    const order = await this.prisma.order.create({
      data: {
        description,
        status: 'PENDING',
      },
    });

    await this.ordersQueue.add('process-order', {
      orderId: order.id,
    });

    return order;
  }

  async findAll() {
    return this.prisma.order.findMany();
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.order.update({
      where: { id },
      data: { status },
    });
  }
}
