import { ApiError } from "./fetchJson.ts";

interface ErrorBody {
  description?: string;
  detail?: string;
  violations?: { message: string }[];
}

export async function sendJson<T = void>(
  path: string,
  body: Record<string, string> = {},
  method: "PATCH" | "POST" = "POST",
): Promise<T> {
  const token = localStorage.getItem("jwt_token"),
    response = await fetch(path, {
      body: JSON.stringify(body),
      headers: {
        Accept: "application/ld+json",
        "Content-Type":
          method === "PATCH"
            ? "application/merge-patch+json"
            : "application/ld+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      method,
    });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as ErrorBody;

    throw new ApiError(
      response.status,
      path,
      error.violations?.[0]?.message ?? error.detail ?? error.description,
    );
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}
