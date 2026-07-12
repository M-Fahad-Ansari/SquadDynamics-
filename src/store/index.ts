import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import orgReducer from './orgSlice';
import type { AuthUser } from '@/types';

const AUTH_KEY = 'squad-dynamics-auth';

function loadAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return undefined;

    const user = JSON.parse(raw) as AuthUser;
    return { auth: { user, isAuthenticated: true, error: null } };
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    org: orgReducer,
  },
  preloadedState: loadAuth(),
});

// Survive a refresh without pulling in redux-persist for a single key.
store.subscribe(() => {
  const { user } = store.getState().auth;

  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
