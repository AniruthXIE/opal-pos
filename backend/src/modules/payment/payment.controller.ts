import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('cash')
  @ApiOperation({ summary: 'Process cash payment' })
  processCash(@Body('amount') amount: number) {
    return this.paymentService.processCashPayment(amount);
  }

  @Post('card')
  @ApiOperation({ summary: 'Process card payment' })
  processCard(
    @Body('amount') amount: number,
    @Body('cardNumber') cardNumber: string,
  ) {
    return this.paymentService.processCardPayment(amount, cardNumber);
  }

  @Post('qr')
  @ApiOperation({ summary: 'Process QR code payment' })
  processQR(@Body('amount') amount: number) {
    return this.paymentService.processQRPayment(amount);
  }

  @Post('voucher')
  @ApiOperation({ summary: 'Process voucher payment' })
  processVoucher(
    @Body('amount') amount: number,
    @Body('voucherCode') voucherCode: string,
  ) {
    return this.paymentService.processVoucherPayment(amount, voucherCode);
  }

  @Post('refund')
  @ApiOperation({ summary: 'Process refund' })
  refund(
    @Body('transactionId') transactionId: string,
    @Body('amount') amount: number,
  ) {
    return this.paymentService.refund(transactionId, amount);
  }
}
