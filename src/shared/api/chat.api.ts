import { request } from './http';
import type { BackendChatMessage, BackendChatSession } from '../types/backend';

interface ChatResponse {
  answer: string;
  sources: string[];
  used_documents: string[];
  session_token: string;
}

export const chatApi = {
  createSession: (token: string, user_identifier?: string) =>
    request<{ session_token: string }>('/chat/sessions', {
      method: 'POST',
      token,
      body: user_identifier ? { user_identifier } : {},
    }),

  listSessions: (token: string) =>
    request<{ sessions: BackendChatSession[] }>('/chat/sessions', {
      method: 'GET',
      token,
    }),

  getMessages: (token: string, sessionToken: string) =>
    request<{ messages: BackendChatMessage[] }>(`/chat/sessions/${sessionToken}/messages`, {
      method: 'GET',
      token,
    }),

  sendMessage: (token: string, payload: { query: string; session_token: string }) =>
    request<ChatResponse>('/chat', {
      method: 'POST',
      token,
      body: payload,
    }),
};
