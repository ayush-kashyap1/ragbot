import React, { useReducer, useMemo } from 'react';
import { ChatContext } from './ChatContext';
import { chatReducer, initialState } from './reducer';

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
