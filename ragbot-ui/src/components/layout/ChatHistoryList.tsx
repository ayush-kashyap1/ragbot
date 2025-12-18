import React from 'react';
import { ChatHistoryItem } from './ChatHistoryItem';
import { useChatContext } from '../../contexts/chat/ChatContext';

export const ChatHistoryList: React.FC = () => {
  const { state } = useChatContext();
  const { sessions } = state;

  if (sessions.length === 0) {
    return (
      <div className="chat-history-list__empty">
        No chat history yet
      </div>
    );
  }

  return (
    <div className="chat-history-list">
      {sessions.map(session => (
        <ChatHistoryItem key={session.id} session={session} />
      ))}
    </div>
  );
};