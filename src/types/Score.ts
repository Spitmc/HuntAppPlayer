export interface RankingEntry {
  completedHunts: number;
  nickname: null | string;
  position: number;
  score: number;
}

export interface ScoreData {
  me: RankingEntry;
  ranking: RankingEntry[];
  stats: {
    huntCount: number;
    malusMinutes: number;
    playMinutes: number;
    precision: null | number;
  };
}
