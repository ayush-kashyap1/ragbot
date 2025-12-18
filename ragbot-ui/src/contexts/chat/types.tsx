export interface UploadedFile {
  id: string;
  name: string;
  file_type: string;
  file_size: number;
  uploaded_at: string;
}

export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  is_deleted: boolean;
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

export interface ChatState {
  currentSession: ChatSession | null ;
  sessions: ChatSession[];
  messages: Message[];
  selectedFileIds: string[];
  isStreaming: boolean;
  isLoadingSessions: boolean;
  error: string | null;
}

export type ChatAction =
  | { type: 'SET_SESSIONS'; payload: ChatSession[]  }
  | { type: 'SET_CURRENT_SESSION'; payload: ChatSession | null}
  | { type: 'ADD_MESSAGE'; payload: Message }
  | {
    type: 'UPDATE_MESSAGE';
    payload: {
      id: string;
      content?: string;
      is_complete?: boolean;
      citations?: Citation[];
    };
  }
  | { type: 'SET_MESSAGES'; payload: Message[]  }
  | { type: 'SET_SELECTED_FILES'; payload: string[] }
  | { type: 'SET_STREAMING'; payload: boolean }
  | { type: 'ADD_SESSION'; payload: ChatSession  }
  | { type: 'DELETE_SESSION'; payload: string }
  | { type: 'SET_LOADING_SESSIONS'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };