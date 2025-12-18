import React from 'react';
import { FiSend } from 'react-icons/fi';

interface SendButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const SendButton: React.FC<SendButtonProps> = ({
  className = '',
  ...props
}) => {
  return (
    <button className={`send-button ${className}`} {...props}>
      <FiSend size={18} />
    </button>
  );
};