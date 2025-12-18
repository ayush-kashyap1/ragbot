import React from 'react';
import { Sidebar } from './SideBar';
import { MessageList } from '../chat/MessageList';
import { ChatInputArea } from '../input/ChatInputArea';

interface ChatLayoutProps {
  children?: React.ReactNode;
}

export const ChatLayout: React.FC<ChatLayoutProps> = () => {
  return (
    <div className="chat-layout">
      <Sidebar />
      <div className="chat-layout__main">
        <MessageList />
        <ChatInputArea />
      </div>
    </div>
  );
};