import { ApiError } from "./fetchJson.ts";
import { sendJson } from "./sendJson.ts";

/**
 * Logs the user in with their email or nickname and stores the JWT.
 * The back reads the identifier from "userEmail" (security.yaml: username_path).
 */
export async function logIn(identifier: string, password: string) {
  // An old token must not be sent: a refused login would look like an expired session.
  localStorage.removeItem("jwt_token");

  const { token } = await sendJson<{ token: string }>("/api/login_check", {
    password,
    userEmail: identifier,
  }).catch((error: unknown) => {
    // Lexik answers in English ("Invalid credentials."): a French message is shown instead.
    if (error instanceof ApiError && error.status === 401) {
      throw new Error("Identifiants incorrects.");
    }
    throw error;
  });

  localStorage.setItem("jwt_token", token);
}
