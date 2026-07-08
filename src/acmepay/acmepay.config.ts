import { ConfigType, registerAs } from '@nestjs/config';

/**
 * Everything the requester needs to reach AcmePay comes from env vars.
 * That is the whole trick: point ACMEPAY_BASE_URL at a mock and the entire
 * backend talks to the mock without a single code change.
 */
export const acmepayConfig = registerAs('acmepay', () => ({
  baseUrl: process.env.ACMEPAY_BASE_URL ?? 'http://localhost:3010',
  apiKey: process.env.ACMEPAY_API_KEY ?? 'test_key_123',
  timeoutMs: parseInt(process.env.ACMEPAY_TIMEOUT_MS ?? '2000', 10),
}));

export type AcmePayConfig = ConfigType<typeof acmepayConfig>;
