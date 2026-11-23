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

export interface ClanRankingEntry {
  name: string;
  players: number;
  position: number;
  score: number;
}

export interface HuntRankingEntry {
  name: string;
  position: number;
  score: number;
}

export interface HuntScore {
  clans: ClanRankingEntry[];
  minClanPlayers: number;
  myClan: ClanRankingEntry | null;
  myPlayer: HuntRankingEntry | null;
  players: HuntRankingEntry[];
}
