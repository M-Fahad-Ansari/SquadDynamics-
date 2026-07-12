import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { fakeDb } from '@/data/fakeDb';
import { AuthUser, Role, User } from '@/types';
import type { RootState } from './index';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  error: null,
};

const toAuthUser = ({ id, name, username, email, role, avatar }: User): AuthUser => ({
  id,
  name,
  username,
  email,
  role,
  avatar,
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSucceeded: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },
    loginFailed: (state, action: PayloadAction<string>) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = action.payload;
    },
    loggedOut: () => initialState,
  },
});

export const { loginSucceeded, loginFailed, loggedOut } = authSlice.actions;

/**
 * Credentials are checked against fakeDb rather than an API. The identifier
 * matches on either email or username.
 */
export const login =
  (identifier: string, password: string) =>
  (dispatch: (action: PayloadAction<AuthUser> | PayloadAction<string>) => void) => {
    const needle = identifier.trim().toLowerCase();
    const match = fakeDb.users.find(
      (u) => u.email.toLowerCase() === needle || u.username.toLowerCase() === needle,
    );

    if (!match || match.password !== password) {
      dispatch(loginFailed('Those credentials do not match any account.'));
      return false;
    }

    dispatch(loginSucceeded(toAuthUser(match)));
    return true;
  };

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectIsAdmin = (state: RootState) => state.auth.user?.role === Role.ADMIN;

export default authSlice.reducer;
