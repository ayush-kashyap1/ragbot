import React, { useReducer, useEffect, useMemo, type ReactNode, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from './AppContext';
import { appReducer } from './reducer';
import { initialState, type AppState } from './types';

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialState = (): AppState => {
    if (typeof window === 'undefined') return initialState;

    try {
      const saved = sessionStorage.getItem('appState');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          isAuthenticated: Boolean(parsed.isAuthenticated),
          isInitialized: Boolean(parsed.isInitialized),
          userData: parsed.userData ?? null,
        };
      }
    } catch (err) {
      console.warn('Failed to parse sessionStorage.appState', err);
    }
    return initialState;
  };

  const [state, dispatch] = useReducer(appReducer, undefined, getInitialState);

  useEffect(() => {
    try {
      sessionStorage.setItem('appState', JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to save appState', err);
    }
  }, [state]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== 'appState' || !e.newValue) return;

      try {
        const parsed = JSON.parse(e.newValue);
        dispatch({ type: 'SET_USER_DATA', payload: parsed.userData });
        dispatch({ type: 'SET_AUTHENTICATED', payload: Boolean(parsed.isAuthenticated) });
        dispatch({ type: 'SET_INITIALIZED', payload: Boolean(parsed.isInitialized) });
      } catch (err) {
        console.warn('Failed to sync storage event', err);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const initializeAuth = useCallback(async () => {
    if (state.isInitialized) return;

    try {
      const response = await fetch(`${API_URL}/auth/refresh/`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({
          type: 'LOGIN',
          payload: {
            userData: data.user
          },
        });

      } else {
        dispatch({ type: 'SET_AUTHENTICATED', payload: false });
        dispatch({ type: 'SET_USER_DATA', payload: null });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      dispatch({ type: 'SET_AUTHENTICATED', payload: false });
      dispatch({ type: 'SET_USER_DATA', payload: null });
    } finally {
      dispatch({ type: 'SET_INITIALIZED', payload: true });
    }
  }
  ,[state.isInitialized]);

  useEffect(() => {
    if (!state.isInitialized || !state.isAuthenticated ) {
      initializeAuth();
    }
  }, []);
  
    useEffect(() => {
    if (!state.isInitialized || !state.isAuthenticated) {
      initializeAuth();
    }
  }, [state.isAuthenticated, state.isInitialized, location.pathname, navigate, initializeAuth]);


  useEffect(() => {
    if (!state.isInitialized) return;

    const PUBLIC_ROUTES = ['/login', '/register'];
    const isPublicRoute = PUBLIC_ROUTES.some(route => location.pathname.startsWith(route));

    if (!state.isAuthenticated && !isPublicRoute) {
      navigate('/login', { replace: true });
    } else if (state.isAuthenticated && isPublicRoute) {
      navigate('/chat', { replace: true });
    }
  }, [state.isAuthenticated, state.isInitialized, location.pathname, navigate]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};