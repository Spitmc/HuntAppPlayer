/**
 * Message to show for a failed request: sendJson errors always carry a message
 * written for users, anything else gets the fallback.
 */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message !== ""
    ? error.message
    : fallback;
}
