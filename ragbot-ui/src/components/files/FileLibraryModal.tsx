import React, { useState, useEffect } from 'react';
import { useChatContext } from '../../contexts/chat/ChatContext';
import { useFileLibrary } from '../../hooks/useFileLibrary';
import { FileItem } from './FileItem';
import { FiX, FiFolder } from 'react-icons/fi';

interface FileLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FileLibraryModal: React.FC<FileLibraryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { state, dispatch } = useChatContext();
  const { files, isLoading } = useFileLibrary();
  const [selectedIds, setSelectedIds] = useState<string[]>(
    state.selectedFileIds
  );


  useEffect(() => {
    if (isOpen) {
      setSelectedIds(state.selectedFileIds);
    }
  }, [isOpen, state.selectedFileIds]);

  const handleToggleFile = (fileId: string) => {
    setSelectedIds(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleApply = () => {
    dispatch({ type: 'SET_SELECTED_FILES', payload: selectedIds });
    onClose();
  };

  const handleSelectAll = () => {
    setSelectedIds(files.map(f => f.id));
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  if (!isOpen) return null;

  return (
    <div className="file-library-modal">
      {}
      <div
        className="file-library-modal__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {}
      <div className="file-library-modal__content" role="dialog" aria-modal="true">
        <div className="file-library-modal__header">
          <div className="file-library-modal__header-content">
            <FiFolder className="file-library-modal__header-icon" />
            <h2 className="file-library-modal__header-title">Select Files</h2>
          </div>
          <button
            type="button"
            className="file-library-modal__close"
            onClick={onClose}
            aria-label="Close file selection"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="file-library-modal__body">
          {isLoading ? (
            <div className="file-library-modal__loading">Loading files...</div>
          ) : files.length === 0 ? (
            <div className="file-library-modal__empty">
              No files uploaded yet.
            </div>
          ) : (
            <>
              <div className="file-library-modal__controls">
                <button
                  type="button"
                  className="file-library-modal__control-btn"
                  onClick={handleSelectAll}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="file-library-modal__control-btn"
                  onClick={handleClearAll}
                >
                  Clear all
                </button>
                <span className="file-library-modal__count">
                  {selectedIds.length} selected
                </span>
              </div>

              <div className="file-library-modal__list">
                {files.map(file => (
                  <FileItem
                    key={file.id}
                    file={file}
                    isSelected={selectedIds.includes(file.id)}
                    onToggle={handleToggleFile}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="file-library-modal__footer">
          <button
            type="button"
            className="file-library-modal__cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="file-library-modal__apply-btn"
            onClick={handleApply}
            disabled={isLoading}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};