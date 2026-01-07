import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { ProductService } from '../product/product.service';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    private readonly productService: ProductService,
  ) {}

  async createCart(sessionId?: string, userId?: string): Promise<Cart> {
    const cart = this.cartRepository.create({
      sessionId,
      userId,
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
    });
    return this.cartRepository.save(cart);
  }

  async getCart(id: string): Promise<Cart> {
    const cart = await this.cartRepository.findOne({
      where: { id },
      relations: ['items', 'items.product'],
    });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }
    return cart;
  }

  async addItem(
    cartId: string,
    productSku: string,
    quantity: number,
  ): Promise<Cart> {
    const cart = await this.getCart(cartId);
    const product = await this.productService.findBySku(productSku);

    if (product.stock < quantity) {
      throw new NotFoundException('Insufficient stock');
    }

    let cartItem = cart.items.find(item => item.productSku === productSku);

    if (cartItem) {
      cartItem.quantity += quantity;
      cartItem.subtotal = cartItem.quantity * product.price;
    } else {
      cartItem = this.cartItemRepository.create({
        cart,
        productSku,
        productName: product.name,
        quantity,
        unitPrice: product.price,
        subtotal: quantity * product.price,
      });
      cart.items.push(cartItem);
    }

    this.calculateTotals(cart);
    return this.cartRepository.save(cart);
  }

  async removeItem(cartId: string, productSku: string): Promise<Cart> {
    const cart = await this.getCart(cartId);
    cart.items = cart.items.filter(item => item.productSku !== productSku);
    this.calculateTotals(cart);
    return this.cartRepository.save(cart);
  }

  async updateItemQuantity(
    cartId: string,
    productSku: string,
    quantity: number,
  ): Promise<Cart> {
    const cart = await this.getCart(cartId);
    const cartItem = cart.items.find(item => item.productSku === productSku);

    if (!cartItem) {
      throw new NotFoundException('Item not found in cart');
    }

    if (quantity <= 0) {
      return this.removeItem(cartId, productSku);
    }

    cartItem.quantity = quantity;
    cartItem.subtotal = quantity * cartItem.unitPrice;
    this.calculateTotals(cart);
    return this.cartRepository.save(cart);
  }

  async clearCart(cartId: string): Promise<Cart> {
    const cart = await this.getCart(cartId);
    cart.items = [];
    cart.subtotal = 0;
    cart.tax = 0;
    cart.total = 0;
    return this.cartRepository.save(cart);
  }

  private calculateTotals(cart: Cart): void {
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.subtotal, 0);
    cart.tax = cart.subtotal * 0.07; // 7% VAT
    cart.total = cart.subtotal + cart.tax;
  }

  async getActiveCartBySession(sessionId: string): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { sessionId, isActive: true },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = await this.createCart(sessionId);
    }

    return cart;
  }
}
