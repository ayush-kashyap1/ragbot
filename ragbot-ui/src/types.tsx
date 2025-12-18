export interface UploadedFile {
  id: string;
  name: string;
  file_type: 'pdf' | 'txt' | 'docx' | 'png' | 'jpg' | 'jpeg';
  file_size: number;
  uploaded_at: string;
}

export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
}

export interface Citation {
  file_id: string;
  file_name: string;
  content_snippet: string;
  similarity_score: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  is_complete: boolean;
  created_at: string;
  citations?: Citation[];
}