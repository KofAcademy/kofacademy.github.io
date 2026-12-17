import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ResolvedTheme, ThemePreference } from '@/core/types';

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  largeFont: boolean;
  setTheme: (next: ThemePreference) => void;
  toggleLargeFont: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): ThemePreference {
  try {
    const stored = localStorage.getItem('academyTheme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    if (localStorage.getItem('night') === 'true') return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function readInitialFont(): boolean {
  try {
    return localStorage.getItem('large') === 'true';
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(readInitialTheme);
  const [largeFont, setLargeFont] = useState<boolean>(readInitialFont);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme =
    theme === 'dark' || (theme === 'system' && systemDark) ? 'dark' : 'light';

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    if (largeFont) {
      document.documentElement.dataset.fontScale = 'large';
    } else {
      delete document.documentElement.dataset.fontScale;
    }
  }, [largeFont]);

  const setTheme = (next: ThemePreference) => {
    setThemeState(next);
    try {
      localStorage.setItem('academyTheme', next);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLargeFont = () => {
    setLargeFont((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('large', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, largeFont, setTheme, toggleLargeFont }),
    [theme, resolvedTheme, largeFont],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
