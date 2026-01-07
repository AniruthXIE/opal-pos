import { Injectable } from '@nestjs/common';
import { Order } from '../order/entities/order.entity';

export interface ReceiptData {
  receiptNumber: string;
  orderNumber: string;
  date: Date;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  storeName: string;
  storeAddress: string;
  taxId: string;
}

@Injectable()
export class ReceiptService {
  generateReceipt(order: Order, storeInfo: any): ReceiptData {
    return {
      receiptNumber: `RCP-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      date: order.createdAt,
      items: order.items.map(item => ({
        name: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      discount: order.discount,
      total: order.total,
      paid: order.paid,
      change: order.change,
      paymentMethod: order.paymentMethod,
      storeName: storeInfo.name || 'Opal Store',
      storeAddress: storeInfo.address || 'Bangkok, Thailand',
      taxId: storeInfo.taxId || '0105551234567',
    };
  }

  generateTextReceipt(receipt: ReceiptData): string {
    const lines: string[] = [];

    lines.push('='.repeat(40));
    lines.push(receipt.storeName);
    lines.push(receipt.storeAddress);
    lines.push(`Tax ID: ${receipt.taxId}`);
    lines.push('='.repeat(40));
    lines.push('');
    lines.push(`Receipt No: ${receipt.receiptNumber}`);
    lines.push(`Order No: ${receipt.orderNumber}`);
    lines.push(`Date: ${receipt.date.toLocaleString('th-TH')}`);
    lines.push('');
    lines.push('-'.repeat(40));
    lines.push('Item'.padEnd(20) + 'Qty'.padEnd(6) + 'Price'.padEnd(10) + 'Total');
    lines.push('-'.repeat(40));

    receipt.items.forEach(item => {
      const name = item.name.length > 18 ? item.name.substring(0, 17) + '.' : item.name;
      lines.push(
        name.padEnd(20) +
        item.quantity.toString().padEnd(6) +
        item.unitPrice.toFixed(2).padEnd(10) +
        item.subtotal.toFixed(2)
      );
    });

    lines.push('-'.repeat(40));
    lines.push('');
    lines.push('Subtotal:'.padEnd(30) + receipt.subtotal.toFixed(2));
    lines.push('Tax (7%):'.padEnd(30) + receipt.tax.toFixed(2));
    if (receipt.discount > 0) {
      lines.push('Discount:'.padEnd(30) + receipt.discount.toFixed(2));
    }
    lines.push('-'.repeat(40));
    lines.push('TOTAL:'.padEnd(30) + receipt.total.toFixed(2));
    lines.push('');
    lines.push('Paid:'.padEnd(30) + receipt.paid.toFixed(2));
    lines.push('Change:'.padEnd(30) + receipt.change.toFixed(2));
    lines.push('');
    lines.push(`Payment Method: ${receipt.paymentMethod}`);
    lines.push('');
    lines.push('='.repeat(40));
    lines.push('Thank you for shopping!');
    lines.push('='.repeat(40));

    return lines.join('\n');
  }
}
