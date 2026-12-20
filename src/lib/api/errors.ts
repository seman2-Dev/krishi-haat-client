/** Every failure of apiFetch is an ApiClientError with a stable `code` the UI can switch on. Messages are safe to show to buyers. */
export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
  get isNetwork() { return this.status === 0; }
  get isUnauthorized() { return this.status === 401; }
}

/** User-facing text for a failure. Never includes stack traces, tokens or raw server internals. */
export function describeError(e: unknown): string {
  if (e instanceof ApiClientError) {
    if (e.code === 'NETWORK_ERROR') return 'We could not reach the server. Check your connection and try again.';
    if (e.code === 'TIMEOUT') return 'The server took too long to respond. Please try again.';
    if (e.status >= 500) return 'Something went wrong on our side. Please try again in a moment.';
    return e.message;
  }
  return 'Something went wrong. Please try again.';
}
