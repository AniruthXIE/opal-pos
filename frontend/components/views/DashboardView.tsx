'use client';

import { useMemo } from 'react';
import { useStore } from '../../lib/store';
import { Header } from '../common/Header';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface DashboardViewProps {
  currentView?: View;
  onViewChange?: (view: View) => void;
}

export function DashboardView({ currentView = 'DASHBOARD', onViewChange }: DashboardViewProps) {
  const { products, orders } = useStore();

  // Calculate today's stats
  const todayStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= today && order.status !== 'CANCELLED';
    });

    const totalRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const totalItems = todayOrders.reduce((sum, order) => sum + order.items.reduce((s, i) => s + i.quantity, 0), 0);

    return {
      revenue: totalRevenue,
      orders: todayOrders.length,
      items: totalItems,
      avgOrder: todayOrders.length > 0 ? totalRevenue / todayOrders.length : 0,
    };
  }, [orders]);

  // Stock summary
  const stockSummary = useMemo(() => {
    const totalProducts = products.length;
    const lowStock = products.filter(p => p.stock <= 10 && p.stock > 0).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const totalValue = products.reduce((sum, p) => sum + (p.cost * p.stock), 0);

    return {
      totalProducts,
      lowStock,
      outOfStock,
      totalStock,
      totalValue,
    };
  }, [products]);

  // Top selling products
  const topProducts = useMemo(() => {
    const sales: { [key: string]: { name: string; quantity: number; revenue: number } } = {};

    orders.forEach(order => {
      if (order.status === 'CANCELLED') return;
      order.items.forEach(item => {
        if (!sales[item.product.id]) {
          sales[item.product.id] = {
            name: item.product.name,
            quantity: 0,
            revenue: 0,
          };
        }
        sales[item.product.id].quantity += item.quantity;
        sales[item.product.id].revenue += item.product.price * item.quantity;
      });
    });

    return Object.values(sales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [orders]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const categories: { [key: string]: { count: number; stock: number; value: number } } = {};

    products.forEach(product => {
      if (!categories[product.category]) {
        categories[product.category] = { count: 0, stock: 0, value: 0 };
      }
      categories[product.category].count += 1;
      categories[product.category].stock += product.stock;
      categories[product.category].value += product.cost * product.stock;
    });

    return Object.entries(categories).map(([name, data]) => ({ name, ...data }));
  }, [products]);

  const categoryLabels: { [key: string]: string } = {
    'BEVERAGE': 'เครื่องดื่ม',
    'FOOD': 'อาหาร',
    'SNACK': 'ขนมขบเคี้ยว',
    'TOBACCO': 'ยาสูบ',
    'HOUSEHOLD': 'ของใช้ในบ้าน',
    'PERSONAL_CARE': 'ของใช้ส่วนตัว',
    'ELECTRONICS': 'อิเล็กทรอนิกส์',
    'OTHER': 'อื่นๆ',
  };

  return (
    <div className="min-h-screen bg-gray-200">
      <Header currentView={currentView} onViewChange={onViewChange || (() => {})} />

      <div className="container mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">ภาพรวมวันนี้</h1>

        {/* Today's Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-1">ยอดขายวันนี้</div>
            <div className="text-3xl font-bold text-gray-900">฿{todayStats.revenue.toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-2">{todayStats.orders} ออเดอร์</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-1">จำนวนสินค้าที่ขาย</div>
            <div className="text-3xl font-bold text-gray-900">{todayStats.items}</div>
            <div className="text-xs text-gray-500 mt-2">ชิ้น</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-1">ค่าเฉลี่ยต่อออเดอร์</div>
            <div className="text-3xl font-bold text-gray-900">฿{todayStats.avgOrder.toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-2">ต่อบิล</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-1">ออเดอร์ทั้งหมด</div>
            <div className="text-3xl font-bold text-gray-900">{orders.length}</div>
            <div className="text-xs text-gray-500 mt-2">ออเดอร์</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Stock Summary */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">สรุปสต็อก</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">สินค้าทั้งหมด</span>
                <span className="font-bold text-gray-900">{stockSummary.totalProducts} รายการ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">สต็อกทั้งหมด</span>
                <span className="font-bold text-gray-900">{stockSummary.totalStock} ชิ้น</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">มูลค่าคงคลัง</span>
                <span className="font-bold text-gray-900">฿{stockSummary.totalValue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-orange-600">สต็อกน้อย (≤10)</span>
                <span className="font-bold text-orange-600">{stockSummary.lowStock} รายการ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-600">หมดสต็อก</span>
                <span className="font-bold text-red-600">{stockSummary.outOfStock} รายการ</span>
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">สินค้าขายดี</h2>
            {topProducts.length === 0 ? (
              <div className="text-center text-gray-500 py-8">ยังไม่มีข้อมูลการขาย</div>
            ) : (
              <div className="space-y-3">
                {topProducts.map((product, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-800">{product.name}</div>
                      <div className="text-sm text-gray-600">{product.quantity} ชิ้น</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">฿{product.revenue.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <h2 className="text-lg font-bold text-gray-900 p-6 pb-4">สรุปตามหมวดหมู่</h2>
          <div className="overflow-x-auto px-6 pb-6">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">หมวดหมู่</th>
                  <th className="text-right py-4 px-6 text-sm font-bold text-gray-900">จำนวนสินค้า</th>
                  <th className="text-right py-4 px-6 text-sm font-bold text-gray-900">สต็อกคงเหลือ</th>
                  <th className="text-right py-4 px-6 text-sm font-bold text-gray-900">มูลค่าคงคลัง</th>
                </tr>
              </thead>
              <tbody>
                {categoryBreakdown.map((cat, idx) => (
                  <tr
                    key={cat.name}
                    className={`border-b border-gray-100 hover:bg-blue-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                  >
                    <td className="py-4 px-6 font-semibold text-gray-900">{categoryLabels[cat.name] || cat.name}</td>
                    <td className="py-4 px-6 text-right text-gray-900">{cat.count}</td>
                    <td className="py-4 px-6 text-right text-gray-900">{cat.stock}</td>
                    <td className="py-4 px-6 text-right font-bold text-gray-900">฿{cat.value.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
