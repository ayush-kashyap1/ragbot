import React from 'react';
import { type UploadedFile } from '../../types';
import { FiFile, FiImage, FiFileText } from 'react-icons/fi';

interface FileItemProps {
  file: UploadedFile;
  isSelected: boolean;
  onToggle: (fileId: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({
  file,
  isSelected,
  onToggle,
}) => {
  const getFileIcon = () => {
    const type = file.file_type.toLowerCase();
    if (['png', 'jpg', 'jpeg'].includes(type)) {
      return <FiImage size={18} />;
    }
    if (type === 'pdf') {
      return <FiFile size={18} />;
    }
    if (type === 'docx') {
      return <FiFileText size={18} />;
    }
    if (type === 'txt') {
      return <FiFileText size={18} />;
    }
    return <FiFile size={18} />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <label className="file-item">
      <input
        type="checkbox"
        className="file-item__checkbox"
        checked={isSelected}
        onChange={() => onToggle(file.id)}
        aria-label={`Select ${file.name}`}
      />
      <div className="file-item__icon">{getFileIcon()}</div>
      <div className="file-item__info">
        <div className="file-item__name" title={file.name}>
          {file.name}
        </div>
        <div className="file-item__meta">
          {file.file_type.toUpperCase()} • {formatFileSize(file.file_size)}
        </div>
      </div>
    </label>
  );
};