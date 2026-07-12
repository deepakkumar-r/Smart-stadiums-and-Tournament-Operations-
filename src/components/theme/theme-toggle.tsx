'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { usePreferences } from '@/components/theme/theme-provider';
import type { ThemePreference } from '@/lib/preferences';

const options: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
];

export function ThemeToggle() {
  const { preferences, setTheme, resolvedTheme } = usePreferences();

  const label =
    preferences.theme === 'system'
      ? `System theme (${resolvedTheme})`
      : preferences.theme === 'dark'
        ? 'Dark theme'
        : 'Light theme';

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/80 p-1 shadow-[0_10px_30px_rgba(2,8,23,0.12)]" aria-label={`Switch theme. Current: ${label}`}>
      {options.map((option) => {
        const Icon = option.icon;
        const selected = preferences.theme === option.value || (option.value === 'system' && preferences.theme === 'system');
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-all ${selected ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,174,239,0.16)]' : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'}`}
            aria-pressed={selected}
            title={option.label}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
