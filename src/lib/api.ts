// In-memory session token (never stored in localStorage/sessionStorage for XSS safety)
let memoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

export class ApiError extends Error {
  status: number;
  data?: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryAuthToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }

  const res = await fetch(url, { ...options, headers });
  if (res.status === 204) return undefined as T;

  let json: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    json = await res.json();
  }

  if (!res.ok) {
    const errMsg =
      (json && typeof json === 'object' && 'error' in json && typeof (json as { error: unknown }).error === 'string'
        ? (json as { error: string }).error
        : `HTTP ${res.status}`);
    throw new ApiError(errMsg, res.status, json);
  }

  return json as T;
}

export async function uploadMediaFile<T>(file: File, altText = ''): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  if (altText.trim()) form.append('alt_text', altText.trim());
  return apiRequest<T>('/api/admin/media/upload', {
    method: 'POST',
    body: form,
  });
}
