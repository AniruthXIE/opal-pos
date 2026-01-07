'use client';

import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

type PaymentMethod = 'CASH' | 'CARD' | 'QR' | 'VOUCHER';

interface PaymentModalProps {
  isOpen: boolean;
  total: number;
  onClose: () => void;
  onPayment: (method: PaymentMethod, paidAmount: number) => void;
}

export function PaymentModal({ isOpen, total, onClose, onPayment }: PaymentModalProps) {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('CASH');
  const [paidAmount, setPaidAmount] = useState('');

  if (!isOpen) return null;

  const paid = parseFloat(paidAmount) || total;

  const paymentMethods = [
    { method: 'CASH' as const, label: 'เงินสด' },
    { method: 'CARD' as const, label: 'บัตรเครดิต' },
    { method: 'QR' as const, label: 'พร้อมเพย์' },
    { method: 'VOUCHER' as const, label: 'วอชเชอร์' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">ชำระเงิน</h2>

        <div className="space-y-4 mb-6">
          <div className="text-center py-4 bg-gray-50 rounded-lg">
            <div className="text-gray-600 text-sm mb-1">ยอดสุทธิ</div>
            <div className="text-3xl font-bold text-gray-900">฿{total.toFixed(2)}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map(({ method, label }) => (
              <button
                key={method}
                onClick={() => setSelectedPayment(method)}
                className={`p-4 rounded-lg border-2 transition-all font-semibold ${
                  selectedPayment === method
                    ? 'border-gray-800 bg-gray-100 text-gray-800'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {selectedPayment === 'QR' && (
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600 mb-3">พร้อมเพย์</div>
              <div className="bg-white p-4 rounded-lg inline-block border">
                <QRCodeCanvas
                  value={`00020101021229370016A00000067701011201166680000000000000662103101${Math.floor(total * 100).toString().padStart(10, '0')}5802TH5913Opal-POS6304`}
                  size={150}
                  level="M"
                />
              </div>
              <div className="text-xs text-gray-500 mt-3">แสกน QR เพื่อชำระเงิน</div>
            </div>
          )}

          {selectedPayment === 'CASH' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">รับเงินสด</label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="กรอกจำนวนเงิน"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-lg font-semibold placeholder:text-gray-500 text-gray-900"
                autoFocus
              />
              {parseFloat(paidAmount) >= total && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                  <div className="text-sm text-gray-600">เงินทอน</div>
                  <div className="text-2xl font-bold text-green-600">
                    ฿{(parseFloat(paidAmount) - total).toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              onClose();
              setPaidAmount('');
              setSelectedPayment('CASH');
            }}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 font-semibold text-gray-700 transition-all duration-200"
          >
            ยกเลิก
          </button>
          <button
            onClick={() => onPayment(selectedPayment, paid)}
            disabled={selectedPayment === 'CASH' && parseFloat(paidAmount) < total}
            className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            ยืนยัน
          </button>
        </div>
      </div>
    </div>
  );
}
