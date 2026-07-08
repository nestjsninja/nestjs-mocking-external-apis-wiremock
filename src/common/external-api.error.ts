export interface ExternalApiErrorPayload {
  url: string;
  message?: string;
  code?: number;
  retryAfter?: string;
}

/**
 * Domain error thrown by every requester when a call to an external API fails.
 * `code` is the upstream HTTP status; it is undefined when there was no
 * response at all (timeout, connection reset, unparseable body).
 */
export class ExternalApiError extends Error {
  readonly url: string;
  readonly code?: number;
  readonly retryAfter?: string;

  constructor({ url, message, code, retryAfter }: ExternalApiErrorPayload) {
    super(message ?? `External API call to [${url}] failed`);
    this.name = ExternalApiError.name;
    this.url = url;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}
