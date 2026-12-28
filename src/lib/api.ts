import { authClient } from "./auth-client";

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Joins the base URL and a path without ever producing `//` in the middle. */
function joinUrl(base: string, path: string): string {
  const normalizedBase = base.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Returns the Better Auth JWT used for `Authorization: Bearer <token>`. */
export async function getAuthToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) return null;
    return data.token;
  } catch {
    return null;
  }
}

type ApiFetchOptions = RequestInit & { auth?: boolean };

/**
 * Typed fetch helper for the VitalDrop Express API.
 * Throws an `ApiError` carrying the HTTP status and the backend message.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { auth = false, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  if (rest.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getAuthToken();
    if (!token) {
      throw new ApiError(401, "Your session could not be verified. Please sign in again.");
    }
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(joinUrl(RAW_API_URL, path), {
    ...rest,
    headers: requestHeaders,
  });

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const backendMessage =
      (payload as { message?: string; error?: { message?: string } } | null)?.message ??
      (payload as { error?: { message?: string } } | null)?.error?.message;
    throw new ApiError(
      response.status,
      backendMessage ?? `Request failed with status ${response.status}.`
    );
  }

  return payload as T;
}
