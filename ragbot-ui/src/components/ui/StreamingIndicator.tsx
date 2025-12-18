import React from 'react';

export const StreamingIndicator: React.FC = () => {
  return (
    <span className="streaming-indicator">
      <span className="streaming-indicator__dot">.</span>
      <span className="streaming-indicator__dot">.</span>
      <span className="streaming-indicator__dot">.</span>
    </span>
  );
};