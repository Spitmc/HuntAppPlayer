export interface Team {
  description: string;
  id: number;
  memberCount: number;
  members: TeamMember[];
  name: string;
  score: number;
}

export interface TeamMember {
  nickname: string;
  score: number;
}

export interface TeamMessage {
  id: number;
  isMine: boolean;
  sender: string;
  text: string;
}