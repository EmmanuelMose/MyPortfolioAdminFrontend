import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export type ChatParticipant = {
  id: number;
  email?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  role: "super_admin" | "admin" | "visitor";
  lastSeenAt: string | null;
  isActive: boolean;
};

export type ChatMessage = {
  id: number;
  conversationId: number;
  senderId: number;
  senderRole: "super_admin" | "admin" | "visitor";
  body: string;
  deliveredAt?: string | null;
  readAt?: string | null;
  editedAt?: string | null;
  createdAt: string;
};

export type ChatConversation = {
  id: number;
  participantAId: number;
  participantAType: "admin" | "visitor";
  participantBId: number;
  participantBType: "admin" | "visitor";
  lastMessageAt: string;
  lastMessagePreview?: string | null;
  unreadCount: number;
  otherParticipant: ChatParticipant | null;
  participants: ChatParticipant[];
  isSuperAdminInvolved: boolean;
  isVisitorInvolved: boolean;
};

export type AdminConversation = {
  id: number;
  participantAId: number;
  participantAType: "admin" | "visitor";
  participantBId: number;
  participantBType: "admin" | "visitor";
  lastMessageAt: string;
  lastMessagePreview?: string | null;
  createdAt?: string;
  participants: ChatParticipant[];
  isSuperAdminInvolved: boolean;
  isVisitorInvolved: boolean;
};

export const listChatUsers = async () => {
  const response = await axios.get(`${ApiDomain}/chat/users`, { headers: authHeaders() });
  return response.data;
};

export const listConversations = async () => {
  const response = await axios.get(`${ApiDomain}/chat/conversations`, { headers: authHeaders() });
  return response.data;
};

export const listAllAdminConversations = async () => {
  const response = await axios.get(`${ApiDomain}/chat/conversations/all`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const startConversation = async (userId: number) => {
  const response = await axios.post(
    `${ApiDomain}/chat/conversations/with/${userId}`,
    {},
    { headers: authHeaders() }
  );
  return response.data;
};

export const listMessages = async (conversationId: number) => {
  const response = await axios.get(
    `${ApiDomain}/chat/conversations/${conversationId}/messages`,
    { headers: authHeaders() }
  );
  return response.data;
};

export const markConversationRead = async (conversationId: number, upToMessageId?: number) => {
  const response = await axios.post(
    `${ApiDomain}/chat/conversations/${conversationId}/read`,
    upToMessageId ? { upToMessageId } : {},
    { headers: authHeaders() }
  );
  return response.data;
};

export const deleteConversation = async (conversationId: number) => {
  const response = await axios.delete(`${ApiDomain}/chat/conversations/${conversationId}`, {
    headers: authHeaders(),
  });
  return response.data;
};