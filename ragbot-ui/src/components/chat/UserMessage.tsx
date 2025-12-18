import React from 'react';
import ReactMarkdown from 'react-markdown';

interface UserMessageProps {
  content: string;
}

export const UserMessage: React.FC<UserMessageProps> = ({ content }) => {
  return <div className="user-message"><ReactMarkdown>{content}</ReactMarkdown>}</div>;
};