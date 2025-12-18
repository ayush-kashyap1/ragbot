import React, { useState } from 'react';
import { FiFileText } from 'react-icons/fi';

interface CitationBadgeProps {
  fileName: string;
  snippet: string;
}

export const CitationBadge: React.FC<CitationBadgeProps> = ({
  fileName,
  snippet,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="citation-badge"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
      tabIndex={0}
      role="button"
      aria-expanded={isOpen}
    >
      <FiFileText size={14} className="citation-badge__icon" />
      <span className="citation-badge__filename">{fileName}</span>

      {isOpen && (
        <div className="citation-badge__popover">
          <div className="citation-badge__popover-content">
            <div className="citation-badge__popover-filename">{fileName}</div>
            <div className="citation-badge__popover-snippet">
              {snippet}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};