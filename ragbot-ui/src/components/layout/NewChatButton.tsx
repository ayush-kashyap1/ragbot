import React, { useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useChatContext } from '../../contexts/chat/ChatContext';

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}

export const NewChatButton: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sessionName, setSessionName] = useState('New chat');
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();
  const { dispatch } = useChatContext();

  const handleCreateSession = async () => {
    if (!sessionName.trim()) {
      toast.error('Session name cannot be empty');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch(`${API_URL}/chat/sessions/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: sessionName.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create session');
      }

      const session = await response.json();


      dispatch({ type: 'SET_MESSAGES', payload: [] });
      dispatch({ type: 'ADD_SESSION', payload: session });
      dispatch({ type: 'SET_CURRENT_SESSION', payload: session });

      navigate(`/chat/${session.id}`);

      setIsModalOpen(false);
      setSessionName('New chat');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create session';
      toast.error(message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateSession();
    }
    if (e.key === 'Escape') {
      setIsModalOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="new-chat-button"
        onClick={() => setIsModalOpen(true)}
        aria-label="Start a new chat"
      >
        <FiPlus size={16} />
        <span>New chat</span>
      </button>

      {isModalOpen && (
        <div className="new-chat-modal">
          <div
            className="new-chat-modal__backdrop"
            onClick={() => setIsModalOpen(false)}
            aria-hidden="true"
          />
          <div
            className="new-chat-modal__content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-chat-modal-title"
          >
            <div className="new-chat-modal__header">
              <h2 id="new-chat-modal-title" className="new-chat-modal__title">
                Name your chat
              </h2>
              <button
                type="button"
                className="new-chat-modal__close"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
              >
                <FiX size={20} />
              </button>
            </div>
            <div className="new-chat-modal__body">
              <input
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="new-chat-modal__input"
                placeholder="e.g., Research notes, Project plan..."
                autoFocus
              />
            </div>
            <div className="new-chat-modal__footer">
              <button
                type="button"
                className="new-chat-modal__cancel"
                onClick={() => setIsModalOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </button>
              <button
                type="button"
                className="new-chat-modal__create"
                onClick={handleCreateSession}
                disabled={isCreating || !sessionName.trim()}
              >
                {isCreating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};