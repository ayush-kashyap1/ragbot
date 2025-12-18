import React from 'react';
import { useChatContext } from '../../contexts/chat/ChatContext';
import { MessageItem } from './MessageItem';
import { EmptyState } from '../ui/EmptyState';

export const MessageList: React.FC = () => {
  const { state } = useChatContext();
  const { messages } = state;

  console.log('[MessageList] render', {
    messages,
    type: typeof messages,
    isArray: Array.isArray(messages),
  });

  if (!Array.isArray(messages)) {
    return <EmptyState />;
  }

  if (messages.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
    </div>
  );
};
