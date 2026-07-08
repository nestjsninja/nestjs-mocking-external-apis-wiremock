import { HttpService } from '@nestjs/axios';

import { ApiSpec, BaseRequesterService, TokenProvider } from '../base-requester.service';
import { ExternalApiError } from '../external-api.error';

const API_SPEC: ApiSpec = { baseUrl: 'http://localhost:3010', timeoutMs: 2000 };

class TestRequesterService extends BaseRequesterService {
  constructor(httpService: HttpService, tokenProvider: TokenProvider) {
    super(httpService, tokenProvider);
  }

  async get(url: string): Promise<any> {
    return this._fetch({ apiSpec: API_SPEC, method: 'GET', url });
  }
}

describe('BaseRequesterService', () => {
  let axiosRef: jest.Mock;
  let requester: TestRequesterService;

  beforeEach(() => {
    axiosRef = jest.fn();

    const httpService = { axiosRef } as unknown as HttpService;
    const tokenProvider: TokenProvider = { getToken: async () => 'token-123' };

    requester = new TestRequesterService(httpService, tokenProvider);
  });

  it('sends the bearer token and returns the response data', async () => {
    axiosRef.mockResolvedValue({ data: { available: 100 } });

    const result = await requester.get('/v1/balance');

    expect(result).toEqual({ available: 100 });
    expect(axiosRef).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: 'http://localhost:3010',
        url: '/v1/balance',
        timeout: 2000,
        headers: expect.objectContaining({ Authorization: 'Bearer token-123' }),
      }),
    );
  });

  it('normalizes an upstream 429 into ExternalApiError with code and retryAfter', async () => {
    axiosRef.mockRejectedValue({
      message: 'Request failed with status code 429',
      response: {
        status: 429,
        data: { error: { type: 'rate_limit_error' } },
        headers: { 'retry-after': '30' },
      },
    });

    const error: ExternalApiError = await requester.get('/v1/charges').catch((err) => err);

    expect(error).toBeInstanceOf(ExternalApiError);
    expect(error.code).toBe(429);
    expect(error.retryAfter).toBe('30');
  });

  it('normalizes a timeout (no response) into ExternalApiError without a code', async () => {
    axiosRef.mockRejectedValue({
      message: 'timeout of 2000ms exceeded',
      code: 'ECONNABORTED',
    });

    const error: ExternalApiError = await requester.get('/v1/balance').catch((err) => err);

    expect(error).toBeInstanceOf(ExternalApiError);
    expect(error.code).toBeUndefined();
    expect(error.message).toContain('timeout');
  });
});
