import React, { useState, useRef, useEffect } from 'react';
import { FiUpload, FiX, FiFile, FiImage, FiFileText } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}
interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = parseInt(import.meta.env.VITE_MAX_UPLOAD_SIZE || '10485760');
  const ALLOWED_TYPES = [
    'application/pdf',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
  ];

  useEffect(() => {
    if (!isOpen) {
      setSelectedFiles([]);
      setUploading(false);
      setIsDragging(false);
    }
  }, [isOpen]);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Supported: PDF, TXT, DOCX, PNG, JPG';
    }
    if (file.size > MAX_FILE_SIZE) {
      const maxSizeMB = MAX_FILE_SIZE / (1024 * 1024);
      return `File too large. Max size: ${maxSizeMB}MB`;
    }
    return null;
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      const error = validateFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      toast.error(errors.join('\n'));
    }

    const newFiles = validFiles.filter(
      (newFile) =>
        !selectedFiles.some((f) => f.name === newFile.name && f.size === newFile.size)
    );

    if (newFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one file');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await fetch(`${API_URL}/storage/upload/`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Upload failed');
      }

      toast.success(`${selectedFiles.length} file(s) uploaded successfully!`);
      onUploadSuccess();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      toast.error(message);
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <FiImage size={16} />;
    }
    if (type === 'application/pdf') {
      return <FiFile size={16} />;
    }
    if (type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return <FiFileText size={16} />;
    }
    return <FiFile size={16} />;
  };

  if (!isOpen) return null;

  return (
    <div className="file-upload-modal">
      <div
        className="file-upload-modal__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="file-upload-modal__content" role="dialog" aria-modal="true">
        <div className="file-upload-modal__header">
          <h2 className="file-upload-modal__title">Upload Files</h2>
          <button
            type="button"
            className="file-upload-modal__close"
            onClick={onClose}
            aria-label="Close upload modal"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="file-upload-modal__body">
          <div
            className={`file-upload-modal__dropzone ${
              isDragging ? 'file-upload-modal__dropzone--dragover' : ''
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={triggerFileInput}
          >
            <FiUpload size={28} className="file-upload-modal__upload-icon" />
            <p className="file-upload-modal__dropzone-text">
              Drag & drop files here, or click to browse
            </p>
            <p className="file-upload-modal__dropzone-hint">
              Supported: PDF, TXT, DOCX, PNG, JPG (Max {MAX_FILE_SIZE / (1024 * 1024)}MB each)
            </p>
            <input
              type="file"
              ref={fileInputRef}
              className="file-upload-modal__file-input"
              multiple
              accept={ALLOWED_TYPES.join(',')}
              onChange={handleFileInput}
              aria-hidden="true"
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className="file-upload-modal__file-list">
              {selectedFiles.map((file, index) => (
                <div key={index} className="file-upload-modal__file-item">
                  <div className="file-upload-modal__file-icon">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="file-upload-modal__file-info">
                    <div className="file-upload-modal__file-name" title={file.name}>
                      {file.name}
                    </div>
                    <div className="file-upload-modal__file-size">
                      {(file.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <button
                    type="button"
                    className="file-upload-modal__file-remove"
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    <FiX size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="file-upload-modal__footer">
          <button
            type="button"
            className="file-upload-modal__cancel-btn"
            onClick={onClose}
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="file-upload-modal__upload-btn"
            onClick={handleSubmit}
            disabled={uploading || selectedFiles.length === 0}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};