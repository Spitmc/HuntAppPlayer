import type { HuntDifficulty } from "../types/Hunt.ts";

const DIFFICULTY_LABELS: Record<HuntDifficulty, string> = {
  DIFFICULTY_EASY: "Facile",
  DIFFICULTY_HARD: "Difficile",
  DIFFICULTY_MEDIUM: "Moyenne",
};

/**
 * Converts an API difficulty into text: "DIFFICULTY_EASY" gives "Facile".
 */
export function formatDifficulty(difficulty: HuntDifficulty): string {
  return DIFFICULTY_LABELS[difficulty];
}
