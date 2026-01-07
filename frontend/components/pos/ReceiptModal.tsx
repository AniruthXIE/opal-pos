'use client';

import { useRef } from 'react';
import { Order } from '../../lib/store';

interface ReceiptModalProps {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
  onPrint: () => void;
}

export function ReceiptModal({ isOpen, order, onClose, onPrint }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !order) return null;

  const paymentLabel =
    order.paymentMethod === 'CASH' ? 'เงินสด' :
    order.paymentMethod === 'CARD' ? 'บัตรเครดิต' :
    order.paymentMethod === 'QR' ? 'พร้อมเพย์' : 'วอชเชอร์';

  const handlePrint = () => {
    const printContent = receiptRef.current?.innerHTML;
    if (!printContent) return;

    const printWindow = window.open('', '', 'width=400,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>ใบเสร็จ</title>
            <style>
              body {
                font-family: 'Courier New', monospace;
                font-size: 12px;
                width: 80mm;
                margin: 0;
                padding: 5mm;
                color: black;
              }
              .receipt-line {
                margin: 2px 0;
              }
              .receipt-divider {
                border-top: 1px dashed black;
                margin: 5px 0;
              }
              .text-center { text-align: center; }
              .text-right { text-align: right; }
              .bold { font-weight: bold; }
              .mb-2 { margin-bottom: 2px; }
            </style>
          </head>
          <body>${printContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
    onPrint();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded shadow-2xl max-w-sm w-full p-0">
        <div ref={receiptRef} className="font-mono text-sm p-6" style={{ fontFamily: 'Courier New, monospace' }}>
          {/* Header */}
          <div className="text-center mb-4">
            <div className="text-xl font-bold">═════════════════</div>
            <div className="text-lg font-bold mb-1">Opal-POS</div>
            <div className="text-xs">Point of Sale System</div>
            <div className="text-lg font-bold mt-2">ใบเสร็จรับเงิน</div>
            <div className="text-xs">RECEIPT</div>
            <div className="text-xl font-bold">═════════════════</div>
          </div>

          {/* Order Info */}
          <div className="mb-2 text-xs leading-relaxed">
            <div className="receipt-line">เลขที่ : <span className="font-bold">{order.orderNumber}</span></div>
            <div className="receipt-line">วันที่ : <span>{new Date(order.createdAt).toLocaleString('th-TH')}</span></div>
            <div className="receipt-line">ชำระ : <span className="font-bold">{paymentLabel}</span></div>
          </div>

          <div className="text-xs border-t-2 border-dashed border-gray-800 py-2 mb-2"></div>

          {/* Items */}
          <div className="mb-2 text-xs leading-relaxed">
            {order.items.map((item, idx) => (
              <div key={idx} className="mb-2">
                <div className="receipt-line">
                  <span>{item.product.name}</span>
                </div>
                <div className="receipt-line">
                  <span>{item.quantity} x {item.product.price.toFixed(2)}</span>
                  <span className="float-right font-bold">
                    {(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs border-t-2 border-dashed border-gray-800 py-2 mb-2"></div>

          {/* Summary */}
          <div className="text-xs leading-relaxed">
            <div className="receipt-line flex justify-between">
              <span>ยอดรวม</span>
              <span>{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="receipt-line flex justify-between">
              <span>ภาษี 7%</span>
              <span>{order.tax.toFixed(2)}</span>
            </div>
            <div className="receipt-line flex justify-between text-base font-bold border-t border-gray-800 pt-1 mt-1">
              <span>ยอดสุทธิ</span>
              <span>{order.total.toFixed(2)}</span>
            </div>
            <div className="receipt-line flex justify-between">
              <span>รับเงิน</span>
              <span>{order.paid.toFixed(2)}</span>
            </div>
            <div className="receipt-line flex justify-between text-base font-bold">
              <span>เงินทอน</span>
              <span>{order.change.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-xs border-t-2 border-dashed border-gray-800 py-2 mt-2"></div>

          {/* Footer */}
          <div className="text-center text-xs mt-3 leading-relaxed">
            <div className="receipt-line">ขอบคุณที่ใช้บริการ</div>
            <div className="receipt-line">Thank you for shopping</div>
            <div className="receipt-line mt-2">*** มูลค่าฝั่งใบเสร็จ ***</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 font-semibold text-gray-700 transition-all duration-200"
          >
            ปิด
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-semibold transition-all duration-200"
          >
            พิมพ์
          </button>
        </div>
      </div>
    </div>
  );
}
