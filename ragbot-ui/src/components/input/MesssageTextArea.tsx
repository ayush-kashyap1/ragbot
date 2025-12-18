import React from 'react';


interface MessageTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const MessageTextarea: React.FC<MessageTextareaProps> = ({
  className = '',
  ...props
}) => {
  return <textarea className={`message-textarea ${className}`} {...props} />;
};