export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/** Calls a CRM API route and returns its data, or throws with the server's message. */
export async function api<T = any>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new ApiError(result?.error || `Request failed (${response.status})`, response.status);
  }
  return result.data as T;
}
