import React, { useState } from 'react';
import { useChatContext } from '../../contexts/chat/ChatContext';
import { useChatRest } from '../../hooks/useChatRest';
import { FileContextSelector } from './FileContextSelector';
import {MessageTextarea} from "./MesssageTextArea.tsx";
import { SendButton } from './SendButton';

export const ChatInputArea: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const { state } = useChatContext();
  const { sendMessage, isLoading } = useChatRest();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputValue.trim() || !state.currentSession || isLoading) {
      return;
    }

    sendMessage(inputValue.trim(), state.selectedFileIds, state.currentSession.id);
    setInputValue('');
  };


  return (
    <div className="chat-input-area">
      <FileContextSelector />
      <form onSubmit={handleSubmit} className="chat-input-area__form">
        <MessageTextarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={state.isStreaming || isLoading}
          placeholder="Message FileChat..."
        />
        <SendButton type="submit" disabled={state.isStreaming || isLoading || !inputValue.trim()} />
      </form>
    </div>
  );
};