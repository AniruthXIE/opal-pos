'use client';

import { useState } from 'react';
import { useStore, Product } from '../../lib/store';
import { Header } from '../common/Header';

type View = 'DASHBOARD' | 'POS' | 'STOCK' | 'ORDERS' | 'PRODUCTS';

interface ProductsViewProps {
  currentView?: View;
  onViewChange?: (view: View) => void;
}

export function ProductsView({ currentView = 'PRODUCTS', onViewChange }: ProductsViewProps) {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();

  const [productForm, setProductForm] = useState<Partial<Product>>({
    sku: '',
    name: '',
    price: 0,
    cost: 0,
    stock: 0,
    category: 'OTHER',
  });

  const [showModal, setShowModal] = useState(false);

  const categories = ['ALL', 'BEVERAGE', 'FOOD', 'SNACK', 'TOBACCO', 'HOUSEHOLD', 'PERSONAL_CARE', 'ELECTRONICS', 'OTHER'];

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (productForm.id) {
      updateProduct(productForm.id, productForm);
    } else {
      addProduct(productForm as Omit<Product, 'id'>);
    }
    setShowModal(false);
    setProductForm({ sku: '', name: '', price: 0, cost: 0, stock: 0, category: 'OTHER' });
  };

  const handleEditProduct = (product: Product) => {
    setProductForm(product);
    setShowModal(true);
  };

  const handleAddProduct = () => {
    setProductForm({ sku: '', name: '', price: 0, cost: 0, stock: 0, category: 'OTHER' });
    setShowModal(true);
  };

  const handleDeleteProduct = (product: Product) => {
    if (confirm('ลบสินค้านี้?')) {
      deleteProduct(product.id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-200 p-6">
      <Header currentView={currentView} onViewChange={onViewChange || (() => {})} />

      <div className="container mx-auto mt-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">สินค้า ({products.length})</h2>
          <button
            onClick={handleAddProduct}
            className="px-6 py-3 bg-gray-800 text-white rounded-xl font-bold hover:bg-gray-900 transition"
          >
            + เพิ่มสินค้า
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">{product.name}</h3>
                  <p className="text-sm text-gray-600 font-semibold">{product.sku}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  product.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                  product.status === 'OUT_OF_STOCK' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {product.status === 'ACTIVE' ? 'ใช้งาน' :
                   product.status === 'OUT_OF_STOCK' ? 'หมดสต็อก' : 'ไม่ใช้งาน'}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">หมวดหมู่</span>
                  <span className="font-semibold">{product.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ราคาขาย</span>
                  <span className="font-semibold text-gray-900">฿{product.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ราคาทุน</span>
                  <span className="font-semibold">฿{product.cost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">สต็อก</span>
                  <span className={`font-semibold ${product.stock <= 10 ? 'text-orange-600' : ''}`}>{product.stock}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => handleEditProduct(product)}
                  className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 text-sm font-semibold"
                >
                  แก้ไข
                </button>
                <button
                  onClick={() => handleDeleteProduct(product)}
                  className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-semibold"
                >
                  ลบ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Product Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {productForm.id ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h2>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ชื่อสินค้า</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">ราคาขาย</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">ราคาทุน</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.cost}
                      onChange={(e) => setProductForm({ ...productForm, cost: parseFloat(e.target.value) || 0 })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">สต็อกเริ่มต้น</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">หมวดหมู่</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                  >
                    {categories.filter(c => c !== 'ALL').map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">บาร์โค้ด (ถ้ามี)</label>
                  <input
                    type="text"
                    value={productForm.barcode || ''}
                    onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 text-gray-900"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 font-semibold text-gray-700 transition-all duration-200"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 font-semibold transition-all duration-200"
                  >
                    {productForm.id ? 'บันทึก' : 'เพิ่ม'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
