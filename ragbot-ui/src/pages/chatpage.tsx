import { useEffect, useState, type JSX } from 'react';
import { useParams } from 'react-router-dom';
import { useChatContext } from '../contexts/chat/ChatContext';
import { useLogout } from '../hooks/useLogout';
import { ChatLayout } from '../components/layout/ChatLayout'
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}

function ChatPage(): JSX.Element {
  const { sessionId } = useParams<{ sessionId?: string }>();
  const { handleLogout } = useLogout();
  const { state, dispatch } = useChatContext();
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedSessions, setHasLoadedSessions] = useState(false);

  const fetchAllSessions = async () => {
    if (hasLoadedSessions) return;

    try {
      console.log('[ChatPage] Fetching all chat sessions...');
      const response = await fetch(`${API_URL}/api/chat/sessions/`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to load sessions');

      const data = await response.json();
      console.log(`[ChatPage] Loaded ${data.sessions?.length || 0} sessions`);
      dispatch({ type: 'SET_SESSIONS', payload: data.sessions || [] });
      setHasLoadedSessions(true);
    } catch (err) {
      console.error('[ChatPage] Session fetch failed:', err);
      toast.error('Failed to load chat history');
    } finally {
      setIsLoading(false);
    }
  };

  const loadActiveSession = async (id: string) => {
    try {
      console.log(`[ChatPage] Loading active session: ${id}`);

      const sessionRes = await fetch(`${API URL}/api/chat/sessions/${id}/`, {
        credentials: 'include',
      });
      if (!sessionRes.ok) throw new Error('Session not found');
      const session = await sessionRes.json();

      const messagesRes = await fetch(`${API_URL}/api/chat/sessions/${id}/messages/`, {
        credentials: 'include',
      });
      if (!messagesRes.ok) throw new Error('Failed to load messages');
      const messages = await messagesRes.json();

      dispatch({ type: 'SET_CURRENT_SESSION', payload: session });
      dispatch({ type: 'SET_MESSAGES', payload: messages });
      console.log(`[ChatPage] Active session loaded with ${messages.length} messages`);
    } catch (err) {
      console.error('[ChatPage] Active session load failed:', err);
      toast.error('Failed to load chat');
      dispatch({ type: 'SET_CURRENT_SESSION', payload: null });
    }
  };

  useEffect(() => {
    fetchAllSessions();

    if (sessionId) {
      loadActiveSession(sessionId);
    } else {
      dispatch({ type: 'SET_CURRENT_SESSION', payload: null });
      dispatch({ type: 'SET_MESSAGES', payload: [] });
      setIsLoading(false);
    }
  }, [sessionId, dispatch]);

  if (isLoading && !state.sessions.length) {
    return (
      <div className="chat-page__loading">
        Loading your conversations...
      </div>
    );
  }

  return <ChatLayout />;
}

export default ChatPage;