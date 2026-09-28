/**
 * Converts a number of minutes into text: 84 gives "1h24" for exemple.
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60),
    rest = minutes % 60;

  if (hours === 0) {
    return `${String(rest)} min`;
  }

  return `${String(hours)}h${String(rest).padStart(2, "0")}`;
}
