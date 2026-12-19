import "server-only";
import type { FormValues } from "@/types/record";
import { hasErrors, normalizeMobile, validateForm } from "@/lib/validation";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function jsonError(message: string, status: number, extra?: object) {
  return Response.json({ error: message, ...extra }, { status });
}

/**
 * Reads and validates a request body with the same rules as the form.
 * Returns clean values ready for the database, or a 400 Response.
 */
export async function parseRecordBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { response: jsonError("Request body must be JSON.", 400) };
  }

  const b = (body ?? {}) as Record<string, unknown>;
  const values: FormValues = {
    name: String(b.name ?? ""),
    age: String(b.age ?? ""),
    mobile: String(b.mobile ?? ""),
    address: String(b.address ?? ""),
  };

  const errors = validateForm(values);
  if (hasErrors(errors)) {
    return { response: jsonError("Validation failed.", 400, { errors }) };
  }

  return {
    data: {
      name: values.name.trim(),
      age: Number(values.age),
      mobile: normalizeMobile(values.mobile.trim()),
      address: values.address.trim(),
    },
  };
}

export function serverError(error: unknown) {
  console.error(error);
  return jsonError("Database error. Please try again.", 500);
}
