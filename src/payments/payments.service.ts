import { Injectable } from '@nestjs/common';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { AcmePayRequesterService } from '../acmepay/acmepay-requester.service';

@Injectable()
export class PaymentsService {
  constructor(private readonly acmePayRequester: AcmePayRequesterService) {}

  async create(dto: CreatePaymentDto, scenario?: string) {
    const charge = await this.acmePayRequester.createCharge(
      {
        amount: dto.amount,
        currency: dto.currency,
        customerId: dto.customerId,
      },
      scenario,
    );

    return {
      paymentId: charge.id,
      status: charge.status,
      amount: charge.amount,
      currency: charge.currency,
    };
  }

  async findOne(id: string, scenario?: string) {
    const charge = await this.acmePayRequester.getCharge(id, scenario);

    return {
      paymentId: charge.id,
      status: charge.status,
      amount: charge.amount,
      currency: charge.currency,
    };
  }

  async refund(id: string, scenario?: string) {
    const refund = await this.acmePayRequester.createRefund(id, scenario);

    return {
      refundId: refund.id,
      paymentId: refund.chargeId,
      status: refund.status,
    };
  }

  async balance(scenario?: string) {
    return this.acmePayRequester.getBalance(scenario);
  }
}
