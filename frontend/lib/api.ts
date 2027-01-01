const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export const API_URL = RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/, "");

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ message: `Request failed (HTTP ${res.status})` }));
    throw new Error(body.message || `Server responded with ${res.status}`);
  }

  return res.json() as Promise<T>;
}
