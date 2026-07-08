import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  create(@Body() dto: CreatePaymentDto, @Headers('x-mock-scenario') scenario?: string) {
    return this.paymentsService.create(dto, scenario);
  }

  // declared before :id so "balance" is not captured as an id
  @Get('balance')
  balance(@Headers('x-mock-scenario') scenario?: string) {
    return this.paymentsService.balance(scenario);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Headers('x-mock-scenario') scenario?: string) {
    return this.paymentsService.findOne(id, scenario);
  }

  @Post(':id/refund')
  refund(@Param('id') id: string, @Headers('x-mock-scenario') scenario?: string) {
    return this.paymentsService.refund(id, scenario);
  }
}
