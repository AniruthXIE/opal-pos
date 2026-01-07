import { Injectable } from '@nestjs/common';

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  message: string;
}

@Injectable()
export class PaymentService {
  async processCashPayment(amount: number): Promise<PaymentResult> {
    // Cash payment - always successful
    return {
      success: true,
      transactionId: `CASH-${Date.now()}`,
      message: 'Cash payment processed successfully',
    };
  }

  async processCardPayment(
    amount: number,
    cardNumber: string,
  ): Promise<PaymentResult> {
    // Simulate card payment processing
    // In production, integrate with payment gateway (Stripe, PayPal, etc.)
    const valid = cardNumber && cardNumber.length >= 13;

    if (!valid) {
      return {
        success: false,
        message: 'Invalid card number',
      };
    }

    return {
      success: true,
      transactionId: `CARD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      message: 'Card payment processed successfully',
    };
  }

  async processQRPayment(amount: number): Promise<PaymentResult> {
    // Simulate QR code payment (Thai QR Payment, PromptPay, etc.)
    return {
      success: true,
      transactionId: `QR-${Date.now()}`,
      message: 'QR payment processed successfully',
    };
  }

  async processVoucherPayment(
    amount: number,
    voucherCode: string,
  ): Promise<PaymentResult> {
    // Simulate voucher/gift card payment
    // In production, validate voucher code against database
    const valid = voucherCode && voucherCode.length >= 8;

    if (!valid) {
      return {
        success: false,
        message: 'Invalid voucher code',
      };
    }

    return {
      success: true,
      transactionId: `VOUCHER-${voucherCode}-${Date.now()}`,
      message: 'Voucher payment processed successfully',
    };
  }

  async refund(transactionId: string, amount: number): Promise<PaymentResult> {
    // Process refund
    return {
      success: true,
      transactionId: `REFUND-${transactionId}`,
      message: 'Refund processed successfully',
    };
  }
}
