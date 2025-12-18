import { type ChatState,type ChatAction } from './types';

export const initialState: ChatState = {
  currentSession: null,
  sessions: [],
  messages: [],
  selectedFileIds: [],
  isStreaming: false,
  isLoadingSessions: false,
  error: null,
};

export const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case 'SET_SESSIONS':
      return { ...state, sessions: action.payload };

    case 'SET_CURRENT_SESSION':
      return { ...state, currentSession: action.payload };

    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };

    case 'UPDATE_MESSAGE':
    return {
      ...state,
      messages: state.messages.map(msg =>
        msg.id === action.payload.id
          ? {
              ...msg,
              content: action.payload.content ?? msg.content,
              is_complete: action.payload.is_complete ?? msg.is_complete,
              citations: action.payload.citations ?? msg.citations,
            }
          : msg
      ),
    };

    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };

    case 'SET_SELECTED_FILES':
      return { ...state, selectedFileIds: action.payload };

    case 'SET_STREAMING':
      return { ...state, isStreaming: action.payload };

    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
        currentSession: action.payload,
      };

    case 'DELETE_SESSION':
      { const updatedSessions = state.sessions.filter(s => s.id !== action.payload);
      return {
        ...state,
        sessions: updatedSessions,
        currentSession: state.currentSession?.id === action.payload ? null : state.currentSession,
        messages: state.currentSession?.id === action.payload ? [] : state.messages,
      }; }

    case 'SET_LOADING_SESSIONS':
      return { ...state, isLoadingSessions: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    default:
      return state;
  }
};