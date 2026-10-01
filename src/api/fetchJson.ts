/**
 * Artificial delay added to every request in development
 */
const DEV_DELAY_MS = import.meta.env.DEV ? 1500 : 0;

/**
 * Error thrown when the API answers with an HTTP error status.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`Erreur ${String(status)} sur ${path}`);
    this.name = "ApiError";
    this.status = status;
  }
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

/**
 * Calls the API and returns the JSON body.
 */
export async function fetchJson<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  await wait(DEV_DELAY_MS);

  const response = await fetch(path, {
    headers: { Accept: "application/ld+json" },
    signal,
  });

  if (!response.ok) {
    throw new ApiError(response.status, path);
  }

  return (await response.json()) as T;
}
