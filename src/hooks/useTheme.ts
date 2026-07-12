import { useCallback, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'squad-dynamics-theme';

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;

  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

// One theme for the whole app: every useTheme() reads the same value, so the
// switcher in the header can't drift out of sync with the <html> class.
let theme: Theme = resolveInitialTheme();
const listeners = new Set<() => void>();

function commit(next: Theme) {
  theme = next;
  document.documentElement.classList.toggle('dark', next === 'dark');
  window.localStorage.setItem(STORAGE_KEY, next);
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const current = useSyncExternalStore(
    subscribe,
    () => theme,
    () => 'dark' as Theme,
  );

  const setTheme = useCallback((next: Theme) => commit(next), []);
  const toggleTheme = useCallback(() => commit(theme === 'dark' ? 'light' : 'dark'), []);

  return { theme: current, setTheme, toggleTheme, isDark: current === 'dark' };
}

/** The shell always opens dark, whatever the OS or the last session preferred. */
export function forceDarkMode() {
  commit('dark');
}
