import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatus } from '@common/enums';
import { CartService } from '../cart/cart.service';
import { ProductService } from '../product/product.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly cartService: CartService,
    private readonly productService: ProductService,
  ) {}

  async createFromCart(cartId: string): Promise<Order> {
    const cart = await this.cartService.getCart(cartId);

    const order = this.orderRepository.create({
      orderNumber: this.generateOrderNumber(),
      cartId,
      subtotal: cart.subtotal,
      tax: cart.tax,
      discount: 0,
      total: cart.total,
      paid: 0,
      change: 0,
      status: OrderStatus.PENDING,
      items: cart.items.map(item =>
        this.orderItemRepository.create({
          productSku: item.productSku,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        }),
      ),
    });

    return this.orderRepository.save(order);
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async findByOrderNumber(orderNumber: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderNumber },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async processPayment(
    id: string,
    paymentMethod: string,
    paidAmount: number,
  ): Promise<Order> {
    const order = await this.findOne(id);

    if (paidAmount < order.total) {
      throw new NotFoundException('Insufficient payment amount');
    }

    order.paymentMethod = paymentMethod;
    order.paid = paidAmount;
    order.change = paidAmount - order.total;
    order.status = OrderStatus.PAID;

    // Deduct stock
    for (const item of order.items) {
      await this.productService.updateStock(item.productSku, -item.quantity);
    }

    return this.orderRepository.save(order);
  }

  async completeOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);
    order.status = OrderStatus.COMPLETED;
    order.completedAt = new Date();

    // Clear the cart
    if (order.cartId) {
      await this.cartService.clearCart(order.cartId);
    }

    return this.orderRepository.save(order);
  }

  async cancelOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.status === OrderStatus.COMPLETED) {
      throw new NotFoundException('Cannot cancel completed order');
    }

    // Check if we need to restore stock (for paid orders)
    const shouldRestoreStock = order.status === OrderStatus.PAID;

    order.status = OrderStatus.CANCELLED;

    // Restore stock if payment was made
    if (shouldRestoreStock) {
      for (const item of order.items) {
        await this.productService.updateStock(item.productSku, item.quantity);
      }
    }

    return this.orderRepository.save(order);
  }

  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `PO${year}${month}${day}${random}`;
  }
}
