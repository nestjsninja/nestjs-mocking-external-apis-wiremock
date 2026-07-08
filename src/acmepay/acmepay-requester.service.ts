import { Method } from 'axios';

import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';

import { AcmePayAuthService } from './acmepay-auth.service';
import { acmepayConfig, AcmePayConfig } from './acmepay.config';
import { Balance, Charge, CreateChargeRequest, Refund } from './acmepay.types';
import { BaseRequesterService } from '../common/base-requester.service';

@Injectable()
export class AcmePayRequesterService extends BaseRequesterService {
  constructor(
    httpService: HttpService,
    authService: AcmePayAuthService,
    @Inject(acmepayConfig.KEY)
    private readonly config: AcmePayConfig,
  ) {
    super(httpService, authService);
  }

  async createCharge(data: CreateChargeRequest, scenario?: string): Promise<Charge> {
    return this._post<Charge>('/v1/charges', data, scenario);
  }

  async getCharge(chargeId: string, scenario?: string): Promise<Charge> {
    return this._get<Charge>(`/v1/charges/${chargeId}`, scenario);
  }

  async createRefund(chargeId: string, scenario?: string): Promise<Refund> {
    return this._post<Refund>('/v1/refunds', { chargeId }, scenario);
  }

  async getBalance(scenario?: string): Promise<Balance> {
    return this._get<Balance>('/v1/balance', scenario);
  }

  private async _get<T>(uri: string, scenario?: string) {
    return this._doFetch<T>(uri, 'GET', undefined, scenario);
  }

  private async _post<T>(uri: string, data: unknown, scenario?: string) {
    return this._doFetch<T>(uri, 'POST', data, scenario);
  }

  private async _doFetch<T>(uri: string, method: Method, data?: unknown, scenario?: string) {
    return this._fetch<T>(
      {
        apiSpec: this.config,
        method,
        url: uri,
        // Demo-only passthrough so curl can steer the mock through the
        // backend. A real integration would not forward this header.
        headers: scenario ? { 'x-mock-scenario': scenario } : undefined,
      },
      data,
    );
  }
}
