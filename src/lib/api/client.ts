export const API_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export class ApiError extends Error {
  status: number;

  details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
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

    let details: Record<string, unknown> | undefined;

    try {
      const body = (await response.json()) as Record<string, unknown>;
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      }

      const {
        message: _message,
        statusCode: _statusCode,
        path: _path,
        timestamp: _timestamp,
        ...rest
      } = body;
      if (Object.keys(rest).length > 0) {
        details = rest;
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

    if (
      response.status === 403 &&
      /deactivated/i.test(message) &&
      !onPaymentFlow
    ) {
      window.dispatchEvent(new Event('khelgaon:unauthorized'));
    }

    throw new ApiError(message, response.status, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function parseContentDispositionFilename(
  header: string | null,
  fallback: string,
) {
  if (!header) {
    return fallback;
  }

  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  const plainMatch = /filename="?([^";]+)"?/i.exec(header);
  return plainMatch?.[1]?.trim() ?? fallback;
}

/** Download a file from an authenticated GET (e.g. CSV export). */
export async function apiDownload(path: string, fallbackFilename = 'export.csv') {
  const response = await fetch(`${API_URL}${path}`, {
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
    let message = response.statusText || 'Download failed';

    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      }
    } catch {
      // Ignore JSON parse errors for CSV/error bodies.
    }

    throw new ApiError(message, response.status);
  }

  const blob = await response.blob();
  const filename = parseContentDispositionFilename(
    response.headers.get('Content-Disposition'),
    fallbackFilename,
  );
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}