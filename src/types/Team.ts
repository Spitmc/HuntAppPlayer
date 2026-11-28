export interface MyTeam {
  clanId: null | number;
}

export interface Team {
  "@id": string;
  clanCreatedAt: string;
  clanDescription: null | string;
  clanInviteCode?: string;
  clanJoinMode: TeamJoinMode;
  clanName: string;
  id: number;
  memberCount: number;
  score?: number;
}

export type TeamJoinMode = "CLAN_INVITE" | "CLAN_OPEN";

export interface TeamMember {
  clanJoinedAt: string;
  clanRole: TeamRole;
  score?: number;
  userId: number;
  userNickname: string;
}

export interface TeamMessage {
  id: number;
  messageContent: string;
  senderId: null | number;
  senderNickname: null | string;
  sendAt: string;
}

export type TeamRole = "CLAN_CHIEF" | "CLAN_MEMBER";
