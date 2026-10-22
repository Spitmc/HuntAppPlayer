export interface MyTeam {
  clanId: null | number;
}

export interface TeamDetail extends TeamSummary {
  inviteCode: null | string;
  isMember: boolean;
  members: TeamMember[];
}

export type TeamJoinMode = "CLAN_INVITE" | "CLAN_OPEN";

export interface TeamMember {
  nickname: string;
  role: string;
  score: number;
}

export interface TeamMessage {
  content: string;
  id: number;
  isMine: boolean;
  sender: null | string;
  sentAt: string;
}

export interface TeamSummary {
  description: null | string;
  id: number;
  joinMode: TeamJoinMode;
  maxMembers: number;
  memberCount: number;
  name: string;
  score: number;
}