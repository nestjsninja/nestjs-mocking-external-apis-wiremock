import { Inject, Injectable } from '@nestjs/common';

import { acmepayConfig, AcmePayConfig } from './acmepay.config';
import { TokenProvider } from '../common/base-requester.service';

/**
 * Real providers hand out short-lived OAuth tokens; this is where you would
 * fetch and cache one. AcmePay keeps it simple: the API key IS the token.
 */
@Injectable()
export class AcmePayAuthService implements TokenProvider {
  constructor(
    @Inject(acmepayConfig.KEY)
    private readonly config: AcmePayConfig,
  ) {}

  async getToken(): Promise<string | undefined> {
    return this.config.apiKey;
  }
}
