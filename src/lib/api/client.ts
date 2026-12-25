export const API_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    const isFormData =
      typeof FormData !== 'undefined' && options.body instanceof FormData;

    if (!isFormData) {
      headers.set('Content-Type', 'application/json');
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const pathName = window.location.pathname;
  const onPaymentFlow =
    pathName.startsWith('/payment/return') ||
    pathName.startsWith('/payment/checkout');

  if (response.status === 401) {
    if (!onPaymentFlow) {
      window.dispatchEvent(new Event('khelgaon:unauthorized'));
    }
  }

  if (!response.ok) {
    let message = response.statusText || 'Request failed';

    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      }
    } catch {
      // Ignore JSON parse errors for non-JSON responses.
    }

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      const suffix = retryAfter
        ? ` Try again in ${retryAfter} seconds.`
        : ' Please wait a moment and try again.';
      throw new ApiError(`Too many requests.${suffix}`, response.status);
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}