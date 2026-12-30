const CONFIGURED_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001/api/v1';

const LOCAL_HOST =
  /^(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+)$/;

/**
 * Browsers only keep the login cookie when the page and the API are on the same host. One computer
 * can be opened as localhost or by its Wi-Fi address, so in local work the API follows the page.
 * Public addresses and relative paths are never changed.
 */
function resolveApiBaseUrl(configured: string): string {
  if (typeof window === 'undefined' || !/^https?:\/\//.test(configured)) return configured;
  const url = new URL(configured);
  const pageHost = window.location.hostname;
  if (!LOCAL_HOST.test(url.hostname) || !LOCAL_HOST.test(pageHost)) return configured;
  url.hostname = pageHost;
  return url.toString().replace(/\/+$/, '');
}

export const API_BASE_URL = resolveApiBaseUrl(CONFIGURED_API_BASE_URL);

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field?: string; issue: string }>;
    requestId?: string;
  };
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: Array<{ field?: string; issue: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Array<{ field?: string; issue: string }> = []
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<ApiSuccessResponse<T>> {
  const { token, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined),
  };

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    credentials: 'include',
  });

  const json = (await res.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!res.ok || !json.success) {
    const errPayload = !json.success ? json.error : undefined;
    throw new ApiClientError(
      res.status,
      errPayload?.code || 'REQUEST_FAILED',
      errPayload?.message || 'Request failed.',
      errPayload?.details || []
    );
  }

  return json;
}
