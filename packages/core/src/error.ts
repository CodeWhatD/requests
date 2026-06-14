export class RequestError extends Error {
  status?: number;
  data?: unknown;

  constructor(message: string, options?: { status?: number; data?: unknown }) {
    super(message);
    this.name = 'RequestError';
    this.status = options?.status;
    this.data = options?.data;
  }
}

export function isRequestError(err: unknown): err is RequestError {
  return err instanceof RequestError;
}
