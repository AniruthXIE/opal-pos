import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  cost?: number;
  stock: number;
  status: string;
}

export interface CartItem {
  id: string;
  productSku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  isActive: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  items: CartItem[];
  createdAt: string;
}

// API Functions
export const productApi = {
  findAll: (page = 1, limit = 50, search?: string) =>
    api.get('/products', { params: { page, limit, search } }),

  findBySku: (sku: string) =>
    api.get(`/products/sku/${sku}`),

  findByBarcode: (barcode: string) =>
    api.get(`/products/barcode/${barcode}`),
};

export const cartApi = {
  create: (sessionId?: string) =>
    api.post('/cart', { sessionId }),

  getCart: (id: string) =>
    api.get(`/cart/${id}`),

  addItem: (cartId: string, productSku: string, quantity: number) =>
    api.post(`/cart/${cartId}/items`, { productSku, quantity }),

  updateQuantity: (cartId: string, productSku: string, quantity: number) =>
    api.put(`/cart/${cartId}/items/${productSku}`, { quantity }),

  removeItem: (cartId: string, productSku: string) =>
    api.delete(`/cart/${cartId}/items/${productSku}`),

  clear: (cartId: string) =>
    api.delete(`/cart/${cartId}/clear`),
};

export const orderApi = {
  createFromCart: (cartId: string) =>
    api.post(`/orders/from-cart/${cartId}`),

  processPayment: (orderId: string, paymentMethod: string, paidAmount: number) =>
    api.post(`/orders/${orderId}/payment`, { paymentMethod, paidAmount }),

  complete: (orderId: string) =>
    api.post(`/orders/${orderId}/complete`),

  cancel: (orderId: string) =>
    api.post(`/orders/${orderId}/cancel`),
};

export const receiptApi = {
  generate: (order: Order, storeInfo: any) =>
    api.post('/receipts/generate', { order, storeInfo }),
};
