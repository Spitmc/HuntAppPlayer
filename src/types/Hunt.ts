export type HuntDifficulty =
  "DIFFICULTY_EASY" | "DIFFICULTY_HARD" | "DIFFICULTY_MEDIUM";

export type HuntStatus = "HUNT_ARCHIVED" | "HUNT_DRAFT" | "HUNT_PUBLISHED";

/**
 * Hunt as returned by the API ("hunt:read").
 */
export interface Hunt {
  "@id": string;
  "@type": "Hunt";
  coverImageDataUri?: null | string;
  difficultyLevel: HuntDifficulty;
  huntCreatedAt: string;
  huntDescription?: string;
  huntEstimatedMinutes: number;
  huntPublishedAt?: string;
  huntStatus: HuntStatus;
  huntTitle: string;
  id: number;
}
