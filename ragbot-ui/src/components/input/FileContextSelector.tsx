import React, { useState } from 'react';
import { useChatContext } from '../../contexts/chat/ChatContext';
import { useFileLibrary } from '../../hooks/useFileLibrary';
import { SelectedFilePill } from './SelectedFilePill';
import { FileLibraryModal } from '../files/FileLibraryModal';
import { FiFolderPlus } from 'react-icons/fi';

export const FileContextSelector: React.FC = () => {
  const { state, dispatch } = useChatContext();
  const { files, isLoading } = useFileLibrary();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRemoveFile = (fileId: string) => {
    const newSelected = state.selectedFileIds.filter(id => id !== fileId);
    dispatch({ type: 'SET_SELECTED_FILES', payload: newSelected });
  };

  const selectedFiles = files.filter(file =>
    state.selectedFileIds.includes(file.id)
  );

  return (
    <>
      <div className="file-context-selector">
        {selectedFiles.length > 0 && (
          <div className="file-context-selector__selected">
            {selectedFiles.map(file => (
              <SelectedFilePill
                key={file.id}
                file={file}
                onRemove={handleRemoveFile}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          className="file-context-selector__button"
          onClick={() => setIsModalOpen(true)}
          disabled={isLoading}
          aria-label="Select files for context"
        >
          <FiFolderPlus size={16} />
          <span>
            {selectedFiles.length > 0
              ? 'Change files'
              : 'Select files for context'}
          </span>
        </button>
      </div>

      <FileLibraryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};