'use client';

import { useStore } from '../../lib/store';
import { Header } from '../common/Header';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface OrdersViewProps {
  currentView?: View;
  onViewChange?: (view: View) => void;
}

export function OrdersView({ currentView = 'ORDERS', onViewChange }: OrdersViewProps) {
  const { orders, completeOrder, cancelOrder } = useStore();

  return (
    <div className="min-h-screen bg-gray-200 p-6">
      <Header currentView={currentView} onViewChange={onViewChange || (() => {})} />

      <div className="container mx-auto mt-6 space-y-4">
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
            <p>ไม่มีออเดอร์</p>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">{order.orderNumber}</h3>
                  <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString('th-TH')}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                  order.status === 'PAID' ? 'bg-blue-100 text-blue-700' :
                  order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {order.status === 'COMPLETED' ? 'สำเร็จ' :
                   order.status === 'PAID' ? 'ชำระแล้ว' :
                   order.status === 'CANCELLED' ? 'ยกเลิก' : 'รอดำเนินการ'}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-1">
                    <span>{item.product.name} x{item.quantity}</span>
                    <span>฿{(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 mt-4 pt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>ยอดรวม</span>
                  <span className="text-gray-900">฿{order.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 mt-1">
                  <span>ชำระโดย</span>
                  <span>{
                    order.paymentMethod === 'CASH' ? 'เงินสด' :
                    order.paymentMethod === 'CARD' ? 'บัตรเครดิต' :
                    order.paymentMethod === 'QR' ? 'พร้อมเพย์' : 'วอชเชอร์'
                  }</span>
                </div>
                {order.status === 'PAID' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => completeOrder(order.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-semibold"
                    >
                      ✓ สำเร็จ
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('ยกเลิกออเดอร์นี้?')) {
                          cancelOrder(order.id);
                        }
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-semibold"
                    >
                      ✕ ยกเลิก
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
