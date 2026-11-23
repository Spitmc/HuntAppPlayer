export interface PlayerSummary {
  id: number;
  nickname: string;
}

export interface Friend {
  friend: PlayerSummary;
  id: number;
  since: null | string;
}

export interface FriendRequest {
  id: number;
  requestedAt: string;
  user: PlayerSummary;
}

export interface FriendRequests {
  received: FriendRequest[];
  sent: FriendRequest[];
}

export interface Player {
  id: number;
  userNickname: string;
}
