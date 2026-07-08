import { Response } from 'express';

import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';

import { ExternalApiError } from './external-api.error';

/**
 * Single place where "the provider failed" becomes an HTTP answer for OUR
 * clients. Simulating provider failures with a mock exercises exactly this.
 */
@Catch(ExternalApiError)
export class ExternalApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ExternalApiErrorFilter.name);

  catch(exception: ExternalApiError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    this.logger.warn(`External API failure on [${exception.url}] (code: ${exception.code ?? 'none'})`);

    // The provider is throttling us: tell the client to slow down too.
    if (exception.code === 429) {
      if (exception.retryAfter) {
        response.setHeader('Retry-After', exception.retryAfter);
      }

      return response.status(429).json({
        statusCode: 429,
        message: 'The payment provider is throttling us. Please retry shortly.',
      });
    }

    // Any other upstream status (401/403/404/5xx): the provider answered, but
    // not usefully. A provider 401 is OUR misconfiguration, not the client's,
    // so it must not surface as a client 401.
    if (exception.code) {
      return response.status(502).json({
        statusCode: 502,
        message: 'The payment provider rejected the request.',
      });
    }

    // No status at all: timeout, connection reset, malformed response...
    return response.status(504).json({
      statusCode: 504,
      message: 'The payment provider did not answer in time.',
    });
  }
}
