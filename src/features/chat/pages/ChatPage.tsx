import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { chatApi } from '../../../shared/api';
import type { BackendChatMessage, BackendChatSession } from '../../../shared/types/backend';
import { Button, Card, Input } from '../../../shared/ui';

export const ChatPage = () => {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<BackendChatSession[]>([]);
  const [currentSessionToken, setCurrentSessionToken] = useState<string | null>(null);
  const [messages, setMessages] = useState<BackendChatMessage[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const loadSessions = async () => {
    if (!token) return;
    try {
      const response = await chatApi.listSessions(token);
      setSessions(response.sessions);
      if (!currentSessionToken && response.sessions[0]) {
        setCurrentSessionToken(response.sessions[0].session_token);
      }
    } catch (loadError) {
      if (loadError instanceof Error) {
        setError(loadError.message);
      }
    }
  };

  const loadMessages = async (sessionToken: string) => {
    if (!token) return;
    try {
      const response = await chatApi.getMessages(token, sessionToken);
      setMessages(response.messages);
    } catch (loadError) {
      if (loadError instanceof Error) {
        setError(loadError.message);
      }
    }
  };

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!currentSessionToken) return;
    void loadMessages(currentSessionToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSessionToken]);

  const handleCreateSession = async () => {
    if (!token) return;
    try {
      const result = await chatApi.createSession(token);
      setCurrentSessionToken(result.session_token);
      await loadSessions();
      setMessages([]);
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      }
    }
  };

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !currentSessionToken || !query.trim()) return;

    setIsSending(true);
    setError(null);
    try {
      await chatApi.sendMessage(token, {
        query,
        session_token: currentSessionToken,
      });
      setQuery('');
      await loadMessages(currentSessionToken);
      await loadSessions();
    } catch (sendError) {
      if (sendError instanceof Error) {
        setError(sendError.message);
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
      <Card title="Sessions" description="Conversation containers for this tenant.">
        <div className="mb-3">
          <Button onClick={handleCreateSession}>New Session</Button>
        </div>
        <div className="space-y-2">
          {sessions.map((session) => (
            <button
              key={session.session_token}
              className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                currentSessionToken === session.session_token
                  ? 'border-brand-400 bg-brand-50'
                  : 'border-slate-200 bg-white'
              }`}
              onClick={() => setCurrentSessionToken(session.session_token)}
              type="button"
            >
              <p className="font-medium text-slate-800">{session.session_token}</p>
            </button>
          ))}
          {sessions.length === 0 ? <p className="text-sm text-slate-600">No sessions yet.</p> : null}
        </div>
      </Card>

      <Card title="Chat" description="Ask grounded questions against ingested tenant data.">
        {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
        <div className="mb-4 max-h-[420px] space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
          {messages.map((message, index) => (
            <div
              key={`${message.created_at}-${index}`}
              className={`rounded-md px-3 py-2 text-sm ${
                message.role === 'user' ? 'bg-brand-50 text-brand-900' : 'bg-slate-100 text-slate-900'
              }`}
            >
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide">{message.role}</p>
              <p>{message.content}</p>
            </div>
          ))}
          {messages.length === 0 ? <p className="text-sm text-slate-600">No messages in this session.</p> : null}
        </div>
        <form className="flex gap-2" onSubmit={handleSendMessage}>
          <Input
            placeholder={currentSessionToken ? 'Ask a grounded question...' : 'Create a session first'}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            disabled={!currentSessionToken}
          />
          <Button type="submit" isLoading={isSending} disabled={!currentSessionToken}>
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
};
