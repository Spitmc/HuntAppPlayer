import type { PlayerSummary } from "./Friend.ts";

export interface PrivateMessage {
  id: number;
  privateMessageContent: string;
  privateMessageSentAt: string;
  senderId: null | number;
}

export interface Conversation {
  lastMessage: {
    content: string;
    senderId: null | number;
    sentAt: string;
  };
  user: PlayerSummary;
}
