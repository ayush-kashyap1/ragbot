import React from 'react';
import { FiX } from 'react-icons/fi';
import { type UploadedFile } from '../../types';

interface SelectedFilePillProps {
  file: UploadedFile;
  onRemove: (fileId: string) => void;
}

export const SelectedFilePill: React.FC<SelectedFilePillProps> = ({
  file,
  onRemove,
}) => {
  const getFileIcon = () => {
    const ext = file.file_type.toLowerCase();
    if (['png', 'jpg', 'jpeg'].includes(ext)) {
      return '🖼️';
    }
    if (ext === 'pdf') {
      return '📄';
    }
    if (ext === 'docx') {
      return '📘';
    }
    return '📄';
  };

  return (
    <div className="selected-file-pill">
      <span className="selected-file-pill__icon">{getFileIcon()}</span>
      <span className="selected-file-pill__name">{file.name}</span>
      <button
        type="button"
        className="selected-file-pill__remove"
        onClick={() => onRemove(file.id)}
        aria-label={`Remove ${file.name}`}
      >
        <FiX size={14} />
      </button>
    </div>
  );
};