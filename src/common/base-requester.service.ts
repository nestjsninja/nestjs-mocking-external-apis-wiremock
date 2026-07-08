import { Method } from 'axios';

import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';

import { ExternalApiError } from './external-api.error';

export interface ApiSpec {
  baseUrl: string;
  timeoutMs: number;
}

export interface EndpointSpec {
  apiSpec: ApiSpec;
  method: Method;
  url: string;
  headers?: Record<string, string | undefined>;
}

export interface TokenProvider {
  getToken(): Promise<string | undefined>;
}

@Injectable()
export abstract class BaseRequesterService {
  protected readonly logger = new Logger(this.constructor.name);

  protected constructor(
    protected readonly httpService: HttpService,
    protected readonly tokenProvider: TokenProvider,
  ) {}

  /**
   * Fetch/send data from/to the external API. Auth, headers, timing and error
   * normalization live here so every concrete requester behaves the same way.
   */
  protected async _fetch<T>(endpointSpec: EndpointSpec, data?: unknown): Promise<T> {
    const token = await this.tokenProvider.getToken();
    const headers = {
      Authorization: token ? `Bearer ${token}` : undefined,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...endpointSpec.headers,
    };

    const { url, method, apiSpec } = endpointSpec;
    const startedAt = Date.now();

    const response = await this.httpService
      .axiosRef({
        url,
        baseURL: apiSpec.baseUrl,
        method,
        headers,
        data,
        timeout: apiSpec.timeoutMs,
      })
      .catch((err) => {
        const upstreamBody = err.response?.data;

        this.logger.error(
          `Call to [${url}] failed after ${Date.now() - startedAt}ms. ` +
            `Status: [${err.response?.status ?? 'none'}]. Reason: ${err.message}`,
        );

        throw new ExternalApiError({
          url,
          message: typeof upstreamBody === 'object' ? JSON.stringify(upstreamBody) : (upstreamBody ?? err.message),
          code: err.response?.status,
          retryAfter: err.response?.headers?.['retry-after'],
        });
      });

    this.logger.log(`Call to [${url}] succeeded in ${Date.now() - startedAt}ms`);

    return response.data;
  }
}
