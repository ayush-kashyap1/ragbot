import React from 'react';
import { useFileLibrary } from '../../hooks/useFileLibrary';
import { FiFile, FiImage, FiFileText } from 'react-icons/fi';

export const FileLibrarySection: React.FC = () => {
  const { files, isLoading } = useFileLibrary();

  if (isLoading) {
    return <div className="file-library-section__loading">Loading...</div>;
  }

  if (files.length === 0) {
    return (
      <div className="file-library-section__empty">
        No files uploaded
      </div>
    );
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <FiImage size={14} />;
    }
    if (type === 'application/pdf') {
      return <FiFile size={14} />;
    }
    if (type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return <FiFileText size={14} />;
    }
    return <FiFile size={14} />;
  };

  return (
    <div className="file-library-section">
      {files.slice(0, 5).map(file => (
        <div key={file.id} className="file-library-section__item">
          <div className="file-library-section__icon">
            {getFileIcon(file.file_type)}
          </div>
          <div className="file-library-section__name" title={file.name}>
            {file.name}
          </div>
        </div>
      ))}
      {files.length > 5 && (
        <div className="file-library-section__more">
          +{files.length - 5} more files
        </div>
      )}
    </div>
  );
};