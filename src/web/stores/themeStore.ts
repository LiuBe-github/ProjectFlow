import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'lpm-theme';

function systemPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function readStoredMode(): ThemeMode {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

interface ThemeStore {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeStore>((set) => {
  // Initial resolved value: 'system' resolves against matchMedia when available,
  // otherwise default to the light theme.
  const initialMode = readStoredMode();
  const initialResolved: ResolvedTheme =
    initialMode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : initialMode;

  // Listen for OS-level scheme changes so 'system' mode responds in realtime.
  if (typeof window !== 'undefined' && window.matchMedia) {
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', (e) => {
        const { mode } = useThemeStore.getState();
        if (mode === 'system') {
          set({ resolved: e.matches ? 'dark' : 'light' });
        }
      });
  }

  return {
    mode: initialMode,
    resolved: initialResolved,
    setMode: (mode) => {
      localStorage.setItem(STORAGE_KEY, mode);
      const resolved: ResolvedTheme =
        mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode;
      set({ mode, resolved });
    },
  };
});