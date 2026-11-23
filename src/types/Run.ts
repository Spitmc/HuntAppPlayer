import type { HuntDifficulty } from "./Hunt.ts";

export interface OngoingRun {
  hunt: { id: number; riddleCount: number; title: string };
  id: number;
  solvedCount: number;
  startedAt: string;
  teamRun: boolean;
}

export interface ProfileRun {
  endedAt: null | string;
  finalScore: null | number;
  hunt: {
    difficulty: HuntDifficulty;
    id: number;
    riddleCount: number;
    title: string;
  };
  id: number;
  startedAt: string;
  teamRun: boolean;
}
