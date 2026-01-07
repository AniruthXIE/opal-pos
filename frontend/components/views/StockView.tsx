'use client';

import { useState } from 'react';
import { useStore, Product } from '../../lib/store';
import { Header } from '../common/Header';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface StockViewProps {
  currentView?: View;
  onViewChange?: (view: View) => void;
}

export function StockView({ currentView = 'STOCK', onViewChange }: StockViewProps) {
  const { products, adjustStock } = useStore();
  const [stockAdjustModal, setStockAdjustModal] = useState<{ product: Product; quantity: number } | null>(null);

  return (
    <div className="min-h-screen bg-gray-200 p-6">
      <Header currentView={currentView} onViewChange={onViewChange || (() => {})} />

      <div className="container mx-auto mt-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">สินค้า</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">หมวดหมู่</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">ราคาขาย</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">ราคาทุน</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">สต็อก</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className={product.stock <= 10 ? 'bg-red-50' : ''}>
                  <td className="px-6 py-4 font-semibold text-gray-700">{product.sku}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold">{product.name}</div>
                    <div className="text-xs text-gray-500">{product.barcode || '-'}</div>
                  </td>
                  <td className="px-6 py-4 text-sm">{product.category}</td>
                  <td className="px-6 py-4 text-right font-semibold">฿{product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right text-gray-600">฿{product.cost.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      product.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : product.stock <= 10
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => setStockAdjustModal({ product, quantity: 0 })}
                      className="px-3 py-1 bg-gray-700 text-white rounded-lg hover:bg-gray-800 text-sm font-semibold"
                    >
                      ปรับสต็อก
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjust Modal */}
      {stockAdjustModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <h2 className="text-xl font-bold mb-4">ปรับสต็อก - {stockAdjustModal.product.name}</h2>
            <p className="text-gray-600 mb-4">สต็อกปัจจุบัน: {stockAdjustModal.product.stock}</p>
            <input
              type="number"
              value={stockAdjustModal.quantity}
              onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, quantity: parseInt(e.target.value) || 0 })}
              placeholder="จำนวนที่จะเพิ่ม/ลด (ใส่เครื่องหมายลบเพื่อลด)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 placeholder:text-gray-500 text-gray-900"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setStockAdjustModal(null)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 font-semibold text-gray-700 transition-all duration-200"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  adjustStock(stockAdjustModal.product.id, stockAdjustModal.quantity);
                  setStockAdjustModal(null);
                }}
                className="flex-1 px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 font-semibold transition-all duration-200"
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
