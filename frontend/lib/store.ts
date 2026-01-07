import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
  category: string;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  paymentMethod: 'CASH' | 'CARD' | 'QR' | 'VOUCHER';
  status: 'PENDING' | 'PAID' | 'COMPLETED' | 'CANCELLED';
  createdAt: Date;
}

interface StoreState {
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  currentOrder: Order | null;

  // Product actions
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, quantity: number) => void;

  // Cart actions
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  // Order actions
  createOrder: (paymentMethod: Order['paymentMethod'], paidAmount: number) => Order;
  completeOrder: (orderId: string) => void;
  cancelOrder: (orderId: string) => void;

  // Calculate totals
  getCartTotals: () => { subtotal: number; tax: number; total: number };
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: [
        { id: '1', sku: 'BEV001', barcode: '885001', name: 'ชาเขียว', price: 35, cost: 20, stock: 100, category: 'BEVERAGE', status: 'ACTIVE' },
        { id: '2', sku: 'BEV002', barcode: '885002', name: 'โคล่า', price: 20, cost: 12, stock: 150, category: 'BEVERAGE', status: 'ACTIVE' },
        { id: '3', sku: 'FOD001', barcode: '885003', name: 'ข้าวมันไก่', price: 45, cost: 25, stock: 50, category: 'FOOD', status: 'ACTIVE' },
        { id: '4', sku: 'FOD002', barcode: '885004', name: 'ก๋วยเตี๋ยว', price: 50, cost: 30, stock: 40, category: 'FOOD', status: 'ACTIVE' },
        { id: '5', sku: 'SNK001', barcode: '885005', name: 'ป๊อปคอร์น', price: 30, cost: 15, stock: 80, category: 'SNACK', status: 'ACTIVE' },
        { id: '6', sku: 'SNK002', barcode: '885006', name: 'บิสกิต', price: 15, cost: 8, stock: 200, category: 'SNACK', status: 'ACTIVE' },
        { id: '7', sku: 'BEV003', barcode: '885007', name: 'น้ำแข็ง', price: 5, cost: 2, stock: 500, category: 'BEVERAGE', status: 'ACTIVE' },
        { id: '8', sku: 'FOD003', barcode: '885008', name: 'ไข่ตุ๋น', price: 25, cost: 12, stock: 30, category: 'FOOD', status: 'ACTIVE' },
        { id: '9', sku: 'BEV004', barcode: '885009', name: 'กาแฟ', price: 40, cost: 22, stock: 60, category: 'BEVERAGE', status: 'ACTIVE' },
        { id: '10', sku: 'SNK003', barcode: '885010', name: 'มันฝรั่งทอด', price: 20, cost: 10, stock: 100, category: 'SNACK', status: 'ACTIVE' },
      ],
      orders: [],
      cart: [],
      currentOrder: null,

      addProduct: (product) => {
        const newProduct: Product = {
          ...product,
          id: Date.now().toString(),
          status: product.stock === 0 ? 'OUT_OF_STOCK' : 'ACTIVE',
        };
        set((state) => ({ products: [...state.products, newProduct] }));
      },

      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? { ...p, ...updates, status: (updates.stock || p.stock) === 0 ? 'OUT_OF_STOCK' : 'ACTIVE' }
              : p
          ),
        }));
      },

      deleteProduct: (id) => {
        set((state) => ({ products: state.products.filter((p) => p.id !== id) }));
      },

      adjustStock: (id, quantity) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  stock: Math.max(0, p.stock + quantity),
                  status: Math.max(0, p.stock + quantity) === 0 ? 'OUT_OF_STOCK' : 'ACTIVE',
                }
              : p
          ),
        }));
      },

      addToCart: (product) => {
        if (product.stock === 0) return;

        set((state) => {
          const existing = state.cart.find((item) => item.product.id === product.id);
          if (existing) {
            if (existing.quantity >= product.stock) return state;
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return { cart: [...state.cart, { product, quantity: 1 }] };
        });
      },

      removeFromCart: (productId) => {
        set((state) => ({ cart: state.cart.filter((item) => item.product.id !== productId) }));
      },

      updateCartQuantity: (productId, quantity) => {
        set((state) => ({
          cart: state.cart.map((item) => {
            if (item.product.id === productId) {
              const newQty = Math.min(Math.max(1, quantity), item.product.stock);
              return { ...item, quantity: newQty };
            }
            return item;
          }),
        }));
      },

      clearCart: () => set({ cart: [] }),

      createOrder: (paymentMethod, paidAmount) => {
        const state = get();
        const { subtotal, tax, total } = state.getCartTotals();

        const order: Order = {
          id: Date.now().toString(),
          orderNumber: `PO${Date.now().toString().slice(-8)}`,
          items: [...state.cart],
          subtotal,
          tax,
          discount: 0,
          total,
          paid: paidAmount,
          change: paidAmount - total,
          paymentMethod,
          status: 'PAID',
          createdAt: new Date(),
        };

        // Deduct stock
        state.cart.forEach((item) => {
          state.adjustStock(item.product.id, -item.quantity);
        });

        set((state) => ({
          orders: [order, ...state.orders],
          cart: [],
          currentOrder: order,
        }));

        return order;
      },

      completeOrder: (orderId) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status: 'COMPLETED' as const } : o
          ),
          currentOrder: null,
        }));
      },

      cancelOrder: (orderId) => {
        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!order || order.status === 'COMPLETED') return;

        // Restore stock
        order.items.forEach((item) => {
          state.adjustStock(item.product.id, item.quantity);
        });

        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status: 'CANCELLED' as const } : o
          ),
        }));
      },

      getCartTotals: () => {
        const state = get();
        const subtotal = state.cart.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
        const tax = subtotal * 0.07;
        const total = subtotal + tax;
        return { subtotal, tax, total };
      },
    }),
    {
      name: 'opal-pos-storage',
    }
  )
);
