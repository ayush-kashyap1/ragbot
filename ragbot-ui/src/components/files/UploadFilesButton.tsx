import React, { useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { FileUploadModal } from './FileUploadModal';
import { useFileLibrary } from '../../hooks/useFileLibrary';

export const UploadFilesButton: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { refetch: refetchFiles } = useFileLibrary();

  const handleUploadSuccess = () => {
    setIsModalOpen(false);
    refetchFiles();
  };

  return (
    <>
      <button
        type="button"
        className="upload-files-button"
        onClick={() => setIsModalOpen(true)}
        aria-label="Upload files"
      >
        <FiUpload size={14} />
      </button>

      <FileUploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </>
  );
};