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

let uploadModePromise: Promise<'blob' | 'local'> | null = null;

function getUploadMode(): Promise<'blob' | 'local'> {
  if (!uploadModePromise) {
    uploadModePromise = apiRequest<{ mode: 'blob' | 'local' }>('/api/admin/media/upload-config')
      .then((r) => r.mode)
      .catch((e) => {
        uploadModePromise = null;
        throw e;
      });
  }
  return uploadModePromise;
}

/**
 * Uploads a media file. On Vercel (Blob storage) the file goes straight from the browser to
 * Vercel Blob with a short-lived token, then gets registered in the media library; locally it
 * is posted to the server as multipart form data.
 */
export async function uploadMediaFile<T>(file: File, altText = ''): Promise<T> {
  const mode = await getUploadMode();
  if (mode === 'blob') {
    const { token, pathname } = await apiRequest<{ token: string; pathname: string }>('/api/admin/media/blob-token', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, contentType: file.type, size: file.size }),
    });
    const { put } = await import('@vercel/blob/client');
    const blob = await put(pathname, file, {
      access: 'public',
      token,
      contentType: file.type,
      multipart: file.size > 8 * 1024 * 1024,
    });
    return apiRequest<T>('/api/admin/media/register', {
      method: 'POST',
      body: JSON.stringify({ url: blob.url, original_name: file.name, alt_text: altText.trim() }),
    });
  }

  const form = new FormData();
  form.append('file', file);
  if (altText.trim()) form.append('alt_text', altText.trim());
  return apiRequest<T>('/api/admin/media/upload', {
    method: 'POST',
    body: form,
  });
}
