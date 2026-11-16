export type RiddleType =
  "RIDDLE_TYPE_GPS" | "RIDDLE_TYPE_MCQ" | "RIDDLE_TYPE_QR" | "RIDDLE_TYPE_TEXT";

export interface CurrentStep {
  arrivedAt?: string;
  attemptCount: number;
  choices: { id: number; label: string }[];
  location?: { label?: string; latitude?: number; longitude?: number };
  position: number;
  riddleEstimatedMinutes: number;
  riddleHint?: string;
  riddlePoints: number;
  riddleStatement: string;
  riddleTitle: string;
  riddleType: RiddleType;
  stepId: number;
  toleranceRadiusMeters?: number;
  total: number;
}

export interface AnswerResult {
  attemptCount: number;
  correct: boolean;
  finalScore?: number;
  finished: boolean;
}
