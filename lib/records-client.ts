import type { FormValues, PersonRecord } from "@/types/record";

/** Browser-side helpers for /api/records. */

const API = "/api/records";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(body?.error ?? `Request failed (${response.status}).`, response.status);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const recordsApi = {
  list: () => request<PersonRecord[]>(API),
  create: (values: FormValues) =>
    request<PersonRecord>(API, { method: "POST", body: JSON.stringify(values) }),
  update: (id: string, values: FormValues) =>
    request<PersonRecord>(`${API}/${id}`, { method: "PUT", body: JSON.stringify(values) }),
  remove: (id: string) => request<void>(`${API}/${id}`, { method: "DELETE" }),
};
