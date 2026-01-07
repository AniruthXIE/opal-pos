'use client';

import { useState } from 'react';
import { useStore, Product } from '../../lib/store';
import { Header } from '../common/Header';
import { ProductCard } from '../pos/ProductCard';
import { CartItem } from '../pos/CartItem';
import { PaymentModal } from '../pos/PaymentModal';
import { ReceiptModal } from '../pos/ReceiptModal';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface POSViewProps {
  currentView?: View;
  onViewChange?: (view: View) => void;
}

export function POSView({ currentView = 'POS', onViewChange }: POSViewProps) {
  const {
    products,
    cart,
    currentOrder,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    createOrder,
    completeOrder,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const { subtotal, tax, total } = useStore.getState().getCartTotals();

  const categories = ['ALL', 'BEVERAGE', 'FOOD', 'SNACK', 'TOBACCO', 'HOUSEHOLD', 'PERSONAL_CARE', 'ELECTRONICS', 'OTHER'];

  const filteredProducts = products.filter(p =>
    (selectedCategory === 'ALL' || p.category === selectedCategory) &&
    (p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
     p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
     p.barcode?.includes(searchTerm))
  );

  const handleBarcodeScan = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode || p.sku === barcode);
    if (product) {
      addToCart(product);
    }
  };

  const handlePayment = (method: string, paidAmount: number) => {
    const order = createOrder(method as any, paidAmount);
    setShowPaymentModal(false);
    setShowReceipt(true);
  };

  const handlePrintReceipt = () => {
    completeOrder(currentOrder!.id);
    setShowReceipt(false);
  };

  const lowStockProducts = products.filter(p => p.stock <= 10);

  return (
    <div className="min-h-screen bg-gray-200">
      <Header currentView={currentView} onViewChange={onViewChange || (() => {})} />

      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Product Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Category & Search */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex flex-wrap gap-2 mb-3">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-gray-800 text-white'
                        : 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    {cat === 'ALL' ? 'ทั้งหมด' :
                     cat === 'BEVERAGE' ? 'เครื่องดื่ม' :
                     cat === 'FOOD' ? 'อาหาร' :
                     cat === 'SNACK' ? 'ขนมขบเคี้ยว' :
                     cat === 'TOBACCO' ? 'ยาสูบ' :
                     cat === 'HOUSEHOLD' ? 'ของใช้ในบ้าน' :
                     cat === 'PERSONAL_CARE' ? 'ของใช้ส่วนตัว' :
                     cat === 'ELECTRONICS' ? 'อิเล็กทรอนิกส์' : 'อื่นๆ'}
                  </button>
                ))}
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="ค้นหาสินค้า, SKU, หรือบาร์โค้ด..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchTerm && handleBarcodeScan(searchTerm)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition placeholder:text-gray-500 text-gray-900"
                  autoFocus
                />
              </div>
            </div>

            {/* Products Grid */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">สินค้า ({filteredProducts.length})</h2>
                {lowStockProducts.length > 0 && (
                  <span className="text-sm text-orange-600 font-semibold">
                    สต็อกน้อย: {lowStockProducts.length} รายการ
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => addToCart(product)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-4 sticky top-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">
                  ตะกร้า ({cart.reduce((sum, item) => sum + item.quantity, 0)})
                </h2>
                {cart.length > 0 && (
                  <button onClick={clearCart} className="text-red-500 hover:text-red-700 text-sm">
                    ล้าง
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p>ไม่มีสินค้าในตะกร้า</p>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-2 max-h-80 overflow-y-auto mb-4">
                    {cart.map((item) => (
                      <CartItem
                        key={item.product.id}
                        item={item}
                        onUpdateQuantity={updateCartQuantity}
                        onRemove={removeFromCart}
                      />
                    ))}
                  </div>

                  {/* Summary */}
                  <div className="border-t border-gray-200 pt-3 space-y-2">
                    <div className="flex justify-between text-gray-600 text-sm">
                      <span>ยอดรวม</span>
                      <span>฿{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 text-sm">
                      <span>ภาษี 7%</span>
                      <span>฿{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-gray-800 pt-2 border-t border-gray-200">
                      <span>ยอดสุทธิ</span>
                      <span className="text-gray-900">฿{total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-4 rounded-xl mt-4 transition-colors"
                  >
                    ชำระเงิน
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        total={total}
        onClose={() => setShowPaymentModal(false)}
        onPayment={handlePayment}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={showReceipt}
        order={currentOrder}
        onClose={() => {
          completeOrder(currentOrder!.id);
          setShowReceipt(false);
        }}
        onPrint={handlePrintReceipt}
      />
    </div>
  );
}
