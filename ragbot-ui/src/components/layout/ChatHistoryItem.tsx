import React from 'react';
import { type ChatSession } from '../../types';
import { FiMessageSquare, FiTrash2 } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

interface ChatHistoryItemProps {
  session: ChatSession;
}

export const ChatHistoryItem: React.FC<ChatHistoryItemProps> = ({ session }) => {
  const navigate = useNavigate();

  const handleSelect = () => {
    navigate(`/chat/${session.id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
      console.log('Delete session:', session.id);
  };

  return (
    <div className="chat-history-item" onClick={handleSelect}>
      <div className="chat-history-item__icon">
        <FiMessageSquare size={14} />
      </div>
      <div className="chat-history-item__title" title={session.title}>
        {session.title}
      </div>
      <button
        type="button"
        className="chat-history-item__delete"
        onClick={handleDelete}
        aria-label={`Delete chat: ${session.title}`}
      >
        <FiTrash2 size={14} />
      </button>
    </div>
  );
};