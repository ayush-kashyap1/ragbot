import React from 'react';
import { type Citation } from '../../types';
import { CitationBadge } from './CitationBadge';
import { StreamingIndicator } from '../ui/StreamingIndicator';
import ReactMarkdown from 'react-markdown';

interface AssistantMessageProps {
  content: string;
  isComplete: boolean;
  citations?: Citation[];
}

export const AssistantMessage: React.FC<AssistantMessageProps> = ({
  content,
  isComplete,
  citations = [],
}) => {
  return (
    <div className="assistant-message">
      <div className="assistant-message__content">
        <ReactMarkdown>{content}</ReactMarkdown>
        {!isComplete && <StreamingIndicator />}
      </div>
      {isComplete && citations.length > 0 && (
        <div className="assistant-message__citations">
          {citations.map((cite, idx) => (
            <CitationBadge
              key={idx}
              fileName={cite.file_name}
              snippet={cite.content_snippet}
            />
          ))}
        </div>
      )}
    </div>
  );
};