import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;

  const mockOrdersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        { provide: OrdersService, useValue: mockOrdersService },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar o service ao criar um pedido', async () => {
    const mockOrder = {
      id: 'uuid-123',
      description: 'Pedido teste',
      status: 'PENDING',
    };

    mockOrdersService.create.mockResolvedValue(mockOrder);

    const result = await controller.create({ description: 'Pedido teste' });

    expect(result).toEqual(mockOrder);
    expect(mockOrdersService.create).toHaveBeenCalledWith('Pedido teste');
  });

  it('deve chamar o service ao listar pedidos', async () => {
    const mockOrders = [
      { id: 'uuid-123', description: 'Pedido 1', status: 'COMPLETED' },
    ];

    mockOrdersService.findAll.mockResolvedValue(mockOrders);

    const result = await controller.findAll();

    expect(result).toEqual(mockOrders);
    expect(mockOrdersService.findAll).toHaveBeenCalled();
  });
});
