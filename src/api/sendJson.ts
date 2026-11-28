import { ApiError } from "./fetchJson.ts";

interface ErrorBody {
  description?: string;
  detail?: string;
  violations?: { message: string }[];
}

const NETWORK_ERROR_MESSAGE =
    "Impossible de joindre le serveur. Vérifiez votre connexion.",
  SERVER_ERROR_MESSAGE = "Une erreur est survenue. Veuillez réessayer.",
  SESSION_EXPIRED_MESSAGE =
    "Votre session a expiré. Veuillez vous reconnecter.";

/**
 * Message shown to the user for an API error.
 * Only 4xx answers carry a message written for users (validation or business rule);
 * other answers, like 5xx ones, may hold technical details and get a generic message.
 */
async function readErrorMessage(response: Response): Promise<string> {
  if (response.status >= 500) {
    return SERVER_ERROR_MESSAGE;
  }

  const error = (await response.json().catch(() => ({}))) as ErrorBody;

  return (
    error.violations?.[0]?.message ??
    error.detail ??
    error.description ??
    SERVER_ERROR_MESSAGE
  );
}

export async function sendJson<T = void>(
  path: string,
  body: Record<string, null | number | string> = {},
  method: "DELETE" | "PATCH" | "POST" = "POST",
): Promise<T> {
  const token = localStorage.getItem("jwt_token"),
    response = await fetch(path, {
      body: method === "DELETE" ? null : JSON.stringify(body),
      headers: {
        Accept: "application/ld+json",
        "Content-Type":
          method === "PATCH"
            ? "application/merge-patch+json"
            : "application/ld+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      method,
    }).catch(() => {
      throw new Error(NETWORK_ERROR_MESSAGE);
    });

  // A token was sent but refused: the session has expired.
  if (response.status === 401 && token) {
    localStorage.removeItem("jwt_token");
    window.location.assign(`${import.meta.env.BASE_URL}login`);
    throw new ApiError(response.status, path, SESSION_EXPIRED_MESSAGE);
  }

  if (!response.ok) {
    throw new ApiError(response.status, path, await readErrorMessage(response));
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}
