/** Client HTTP vers le FastAPI TrustFund (source de vérité métier). */

export type ApiResult<T> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; code?: string };

const TOKEN_KEY = 'trustfund.api.token';

export function apiBase(): string {
  const raw = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
  return String(raw).replace(/\/$/, '');
}

export function getAccessToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode */
  }
}

export function roleVersApi(role: string): string {
  if (role === 'financier') return 'sponsor';
  if (role === 'fournisseur') return 'supplier';
  if (role === 'beneficiaire') return 'beneficiary';
  return role;
}

export function roleDepuisApi(role: string): string {
  if (role === 'sponsor') return 'financier';
  if (role === 'supplier') return 'fournisseur';
  if (role === 'beneficiary') return 'beneficiaire';
  return role;
}

export async function apiRequest<T = Record<string, unknown>>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const token = getAccessToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const body = init.body;
  if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${apiBase()}${path}`, { ...init, headers });
  } catch {
    return {
      ok: false,
      error: 'Backend injoignable. Lance uvicorn sur le port 8000.',
      code: 'NETWORK',
    };
  }

  let payload: {
    success?: boolean;
    data?: T;
    message?: string;
    error?: { code?: string; message?: string };
    status?: string;
    service?: string;
  } = {};
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    return { ok: false, error: 'Réponse API illisible.', code: 'PARSE' };
  }

  if (payload.success === false || !response.ok) {
    return {
      ok: false,
      error: payload.error?.message || `Erreur HTTP ${response.status}`,
      code: payload.error?.code,
    };
  }

  if (payload.data !== undefined) {
    return { ok: true, data: payload.data, message: payload.message };
  }

  return { ok: true, data: payload as T };
}

export async function pingBackend(): Promise<
  ApiResult<{ status: string; service: string }>
> {
  return apiRequest('/health');
}
