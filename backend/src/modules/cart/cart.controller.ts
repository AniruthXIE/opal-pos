import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CartService } from './cart.service';

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @ApiOperation({ summary: 'Create new cart' })
  create(@Body('sessionId') sessionId?: string, @Body('userId') userId?: string) {
    return this.cartService.createCart(sessionId, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get cart by ID' })
  findOne(@Param('id') id: string) {
    return this.cartService.getCart(id);
  }

  @Post(':id/items')
  @ApiOperation({ summary: 'Add item to cart' })
  addItem(
    @Param('id') id: string,
    @Body('productSku') productSku: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.addItem(id, productSku, quantity);
  }

  @Delete(':id/items/:productSku')
  @ApiOperation({ summary: 'Remove item from cart' })
  removeItem(@Param('id') id: string, @Param('productSku') productSku: string) {
    return this.cartService.removeItem(id, productSku);
  }

  @Put(':id/items/:productSku')
  @ApiOperation({ summary: 'Update item quantity' })
  updateQuantity(
    @Param('id') id: string,
    @Param('productSku') productSku: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.updateItemQuantity(id, productSku, quantity);
  }

  @Delete(':id/clear')
  @ApiOperation({ summary: 'Clear cart' })
  clear(@Param('id') id: string) {
    return this.cartService.clearCart(id);
  }
}
