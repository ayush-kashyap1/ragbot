
export interface UserData {
  last_name: string;
  first_name: string;
  email?: string;
}

export interface AppState {
  isAuthenticated: boolean;
  isInitialized: boolean;
  userData: UserData | null;
}

export interface AppAction {
  type: string;
  payload?: any;
}

export const initialState: AppState = {
  isAuthenticated: false,
  isInitialized: false,
  userData: null,
};