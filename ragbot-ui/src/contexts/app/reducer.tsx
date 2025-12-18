import {type AppState, type AppAction, initialState } from './types';

export function appReducer(state: AppState, action: AppAction): AppState {
  let newState = { ...state };

  switch (action.type) {
    case 'LOGIN':
      newState = {
        ...state,
        isAuthenticated: true,
        userData: action.payload?.userData || null,
        isInitialized: false,
      };
      break;

    case 'LOGOUT':
      newState = { ...initialState };
      break;

    case 'SET_USER_DATA':
      newState = {
        ...state,
        userData: action.payload || null,
      };
      break;

    case 'SET_INITIALIZED':
      newState = {
        ...state,
        isInitialized: Boolean(action.payload),
      };
      break;

    case 'SET_AUTHORIZED':
      newState = {
        ...state,
        isAuthenticated: Boolean(action.payload),
      };
      break;

    default:
      return state;
  }

    if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem('appState', JSON.stringify(newState));
    } catch (err) {
      console.warn('Failed to save appState to sessionStorage', err);
    }
  }

  return newState;
}