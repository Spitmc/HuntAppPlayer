/**
 * Artificial delay added to every request in development
 */
// const DEV_DELAY_MS = import.meta.env.DEV ? 1500 : 0; Remove it so you can see the app's actual performance.

/**
 * Error thrown when the API answers with an HTTP error status.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, path: string, message?: string) {
    super(message ?? `Erreur ${String(status)} sur ${path}`);
    this.name = "ApiError";
    this.status = status;
  }
}

/*function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}*/

export async function fetchJson<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  //await wait(DEV_DELAY_MS);

  const token = localStorage.getItem("jwt_token"),
    response = await fetch(path, {
      headers: {
        Accept: "application/ld+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal,
    });

  if (response.status === 401) {
    localStorage.removeItem("jwt_token");
    window.location.assign(`${import.meta.env.BASE_URL}login`);
  }

  if (!response.ok) {
    throw new ApiError(response.status, path);
  }

  return (await response.json()) as T;
}
