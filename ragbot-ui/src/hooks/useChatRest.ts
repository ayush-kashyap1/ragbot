import { useState } from 'react';
import { useChatContext } from '../contexts/chat/ChatContext';
import type { Citation } from '../types';


const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}

export interface ChatResponse {
  content: string;
  citations: Citation[];
}

export const useChatRest = () => {
  const { dispatch } = useChatContext();
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content: string, fileIds: string[], sessionId: string) => {
    if (!content.trim() || isLoading) return;

    setIsLoading(true);
    dispatch({ type: 'SET_STREAMING', payload: true });

    const userMessageId = crypto.randomUUID();
    const userMessage = {
      id: userMessageId,
      role: 'user' as const,
      content: content.trim(),
      is_complete: true,
      created_at: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    try {
      const response = await fetch(`${API_URL}/chat/sessions/${sessionId}/message/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content.trim(),
          file_ids: fileIds,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response from AI');
      }

      const data: ChatResponse = await response.json();
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant' as const,
        content: data.content,
        is_complete: true,
        created_at: new Date().toISOString(),
        citations: data.citations || [],
      };

      dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });

    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unexpected error occurred';
      dispatch({ type: 'SET_ERROR', payload: message });

      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `⚠️ ${message}`,
          is_complete: true,
          created_at: new Date().toISOString(),
        },
      });

    } finally {
      setIsLoading(false);
      dispatch({ type: 'SET_STREAMING', payload: false });
    }
  };

  return { sendMessage, isLoading };
};