import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'super_admin' | 'branch_admin' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeCode?: string;
  branchId?: string | null;
  branchName?: string;
  designation?: string;
  department?: string;
  avatarUrl?: string;
  leaveBalance?: {
    earnedPL?: number;
    casualCL?: number;
    sickSL?: number;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Check local storage for existing session
let storedToken: string | null = null;
let storedUser: User | null = null;

try {
  storedToken = localStorage.getItem('worksync_token');
  const rawUser = localStorage.getItem('worksync_user');
  if (rawUser && storedToken) {
    storedUser = JSON.parse(rawUser);
  } else {
    // Clean up partial data if one exists without the other
    localStorage.removeItem('worksync_token');
    localStorage.removeItem('worksync_user');
    storedToken = null;
    storedUser = null;
  }
} catch (e) {
  console.error('Failed to parse stored auth session:', e);
  localStorage.removeItem('worksync_token');
  localStorage.removeItem('worksync_user');
  storedToken = null;
  storedUser = null;
}

const initialState: AuthState = {
  user: storedUser,
  token: storedToken,
  isAuthenticated: Boolean(storedToken && storedUser),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('worksync_token', action.payload.token);
      localStorage.setItem('worksync_user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem('worksync_token');
        localStorage.removeItem('worksync_user');
        sessionStorage.clear();
      } catch (e) {
        // ignore
      }
    },
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = {...state.user,...action.payload };
        localStorage.setItem('worksync_user', JSON.stringify(state.user));
      }
    },
  },
});

export const { setCredentials, logout, updateProfile } = authSlice.actions;
export default authSlice.reducer;

