import React from 'react';
import { FiMessageSquare } from 'react-icons/fi';

export const EmptyState: React.FC = () => {
  return (
    <div className="empty-state">
      <FiMessageSquare size={48} className="empty-state__icon" />
      <h2 className="empty-state__title">No messages yet</h2>
      <p className="empty-state__description">
        Start a conversation by typing a message below.
      </p>
    </div>
  );
};