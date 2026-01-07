import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReceiptService } from './receipt.service';
import { Order } from '../order/entities/order.entity';

@ApiTags('receipts')
@Controller('receipts')
export class ReceiptController {
  constructor(private readonly receiptService: ReceiptService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate receipt from order' })
  generate(@Body() order: Order, @Body('storeInfo') storeInfo: any) {
    const receipt = this.receiptService.generateReceipt(order, storeInfo);
    return {
      data: receipt,
      text: this.receiptService.generateTextReceipt(receipt),
    };
  }
}
