import { useEffect, useRef, useState } from 'react';
import { useChatContext } from '../contexts/chat/ChatContext';

const WEBSOCKET_BASE = import.meta.env.VITE_WEBSOCKET_URL;

if (!WEBSOCKET_BASE) {
  throw new Error('VITE_WEBSOCKET_URL is not defined in .env');
}

const getAccessToken = (): string | null => {
  const match = document.cookie.match(/(^|;\s*)access_token=([^;]*)/);
  console.log(match)
  return match ? decodeURIComponent(match[2]) : null;

};

export const useChatChannel = () => {
  const { dispatch } = useChatContext();
  const websocketRef = useRef<WebSocket | null>(null);
  const currentMessageIdRef = useRef<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const closeConnection = () => {
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
    setIsConnected(false);
    currentMessageIdRef.current = null;
  };

  const connect = (sessionId: string) => {
    closeConnection();

    const token = getAccessToken();
    if (!token) {
      dispatch({ type: 'SET_ERROR', payload: 'Authentication required' });
      return;
    }

    const wsUrl = `${WEBSOCKET_BASE}/chat/${sessionId}/?token=${encodeURIComponent(token)}`;
    console.log('Connecting to:', wsUrl);

    const ws = new WebSocket(wsUrl);
    websocketRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected:', sessionId);
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case 'stream_token': {
            if (!currentMessageIdRef.current) {
              const messageId = crypto.randomUUID();
              currentMessageIdRef.current = messageId;

              dispatch({
                type: 'ADD_MESSAGE',
                payload: {
                  id: messageId,
                  role: 'assistant',
                  content: data.token,
                  is_complete: false,
                  created_at: new Date().toISOString(),
                },
              });
              return;
            }

            dispatch({
              type: 'UPDATE_MESSAGE',
              payload: {
                id: currentMessageIdRef.current,
                content: data.token,
              },
            });
            break;
          }

          case 'stream_end': {
            if (currentMessageIdRef.current) {
              dispatch({
                type: 'UPDATE_MESSAGE',
                payload: {
                  id: currentMessageIdRef.current,
                  is_complete: true,
                  citations: data.citations ?? [],
                },
              });
            }

            currentMessageIdRef.current = null;
            dispatch({ type: 'SET_STREAMING', payload: false });
            break;
          }

          case 'error': {
            dispatch({
              type: 'SET_ERROR',
              payload: data.message || 'An error occurred',
            });
            dispatch({ type: 'SET_STREAMING', payload: false });
            currentMessageIdRef.current = null;
            break;
          }

          default:
            console.warn('Unknown WS message type:', data.type);
        }
      } catch (err) {
        console.error('Invalid WebSocket message:', err);
        dispatch({ type: 'SET_ERROR', payload: 'Invalid message format' });
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
      dispatch({ type: 'SET_ERROR', payload: 'Connection failed' });
      dispatch({ type: 'SET_STREAMING', payload: false });
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      websocketRef.current = null;
      setIsConnected(false);
    };
  };

  const sendMessage = (content: string, fileIds: string[]) => {
    if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) {
      dispatch({ type: 'SET_ERROR', payload: 'Not connected to chat' });
      return;
    }

    dispatch({ type: 'SET_STREAMING', payload: true });

    websocketRef.current.send(
      JSON.stringify({
        message: content,
        file_ids: fileIds,
      })
    );
  };

  useEffect(() => {
    return () => {
      closeConnection();
    };
  }, []);

  return {
    connect,
    sendMessage,
    closeConnection,
    isConnected,
  };
};