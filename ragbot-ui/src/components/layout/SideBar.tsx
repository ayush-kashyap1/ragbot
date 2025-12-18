import React from 'react';
import { SidebarHeader } from './SidebarHeader';
import { NewChatButton } from './NewChatButton';
import { ChatHistoryList } from './ChatHistoryList';
import { FileLibrarySection } from './FileLibrarySection';
import { UploadFilesButton } from '../files/UploadFilesButton';


export const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <SidebarHeader />
      <div className="sidebar__content">
        <NewChatButton />
        <ChatHistoryList />
        <div className="sidebar__section">
          <div className="sidebar__section-header">
            <h3 className="sidebar__section-title">Your files</h3>
            <UploadFilesButton />
          </div>
          <FileLibrarySection />
        </div>
      </div>
    </aside>
  );
};