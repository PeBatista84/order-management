import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma.service';
import { getQueueToken } from '@nestjs/bullmq';

describe('OrdersService', () => {
  let service: OrdersService;

  const mockPrisma = {
    order: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockQueue = {
    add: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: getQueueToken('orders'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('deve criar um pedido com status PENDING', async () => {
    const mockOrder = {
      id: 'uuid-123',
      description: 'Pedido teste',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPrisma.order.create.mockResolvedValue(mockOrder);
    mockQueue.add.mockResolvedValue({});

    const result = await service.create('Pedido teste');

    expect(result).toEqual(mockOrder);
    expect(mockPrisma.order.create).toHaveBeenCalledWith({
      data: {
        description: 'Pedido teste',
        status: 'PENDING',
      },
    });
    expect(mockQueue.add).toHaveBeenCalledWith('process-order', {
      orderId: 'uuid-123',
    });
  });

  it('deve listar todos os pedidos', async () => {
    const mockOrders = [
      { id: 'uuid-123', description: 'Pedido 1', status: 'COMPLETED' },
      { id: 'uuid-456', description: 'Pedido 2', status: 'PENDING' },
    ];

    mockPrisma.order.findMany.mockResolvedValue(mockOrders);

    const result = await service.findAll();

    expect(result).toEqual(mockOrders);
    expect(mockPrisma.order.findMany).toHaveBeenCalled();
  });
});
