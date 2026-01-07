import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OrderService } from './order.service';

@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('from-cart/:cartId')
  @ApiOperation({ summary: 'Create order from cart' })
  createFromCart(@Param('cartId') cartId: string) {
    return this.orderService.createFromCart(cartId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Get('number/:orderNumber')
  @ApiOperation({ summary: 'Get order by order number' })
  findByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.orderService.findByOrderNumber(orderNumber);
  }

  @Post(':id/payment')
  @ApiOperation({ summary: 'Process payment for order' })
  processPayment(
    @Param('id') id: string,
    @Body('paymentMethod') paymentMethod: string,
    @Body('paidAmount') paidAmount: number,
  ) {
    return this.orderService.processPayment(id, paymentMethod, paidAmount);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete order' })
  complete(@Param('id') id: string) {
    return this.orderService.completeOrder(id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel order' })
  cancel(@Param('id') id: string) {
    return this.orderService.cancelOrder(id);
  }
}
