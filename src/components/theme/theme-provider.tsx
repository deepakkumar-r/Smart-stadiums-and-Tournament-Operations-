'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  clearAiCache,
  defaultPreferences,
  readPreferences,
  resolveTheme,
  writePreferences,
  type AppPreferences,
  type ResolvedTheme,
  type ThemePreference,
} from '@/lib/preferences';

type PreferencesContextValue = {
  preferences: AppPreferences;
  resolvedTheme: ResolvedTheme;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  setTheme: (theme: ThemePreference) => void;
  clearAiCache: () => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function applyDocumentPreferences(preferences: AppPreferences, resolvedTheme: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(resolvedTheme);
  root.dataset.theme = resolvedTheme;
  root.classList.toggle('compact-mode', preferences.compactMode);
  root.classList.toggle('no-animations', !preferences.animationsEnabled || preferences.reducedMotion);
  root.classList.toggle('high-contrast', preferences.highContrast);
  root.style.setProperty('--font-scale', preferences.largeText ? '1.05' : '1');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AppPreferences>(defaultPreferences);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = readPreferences();
    const resolved = resolveTheme(stored.theme);
    setPreferences(stored);
    setResolvedTheme(resolved);
    applyDocumentPreferences(stored, resolved);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || preferences.theme !== 'system') {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const resolved = resolveTheme('system');
      setResolvedTheme(resolved);
      applyDocumentPreferences(preferences, resolved);
    };

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [mounted, preferences]);

  const updatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    setPreferences((current) => {
      const next = writePreferences({ ...current, ...patch }) as AppPreferences;
      const resolved = resolveTheme(next.theme);
      setResolvedTheme(resolved);
      applyDocumentPreferences(next, resolved);
      return next;
    });
  }, []);

  const setTheme = useCallback((theme: ThemePreference) => {
    updatePreferences({ theme });
  }, [updatePreferences]);

  const handleClearAiCache = useCallback(() => {
    clearAiCache();
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      resolvedTheme,
      updatePreferences,
      setTheme,
      clearAiCache: handleClearAiCache,
    }),
    [preferences, resolvedTheme, updatePreferences, setTheme, handleClearAiCache],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error('usePreferences must be used within ThemeProvider');
  }

  return context;
}
