import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma.service';

interface OrderJobData {
  orderId: string;
}

@Processor('orders')
export class OrdersProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<OrderJobData>) {
    console.log(`Processando pedido: ${job.data.orderId}`);

    await this.prisma.order.update({
      where: { id: job.data.orderId },
      data: { status: 'PROCESSING' },
    });

    await new Promise((resolve) => setTimeout(resolve, 2000));

    await this.prisma.order.update({
      where: { id: job.data.orderId },
      data: { status: 'COMPLETED' },
    });

    console.log(`Pedido ${job.data.orderId} finalizado!`);
  }
}
