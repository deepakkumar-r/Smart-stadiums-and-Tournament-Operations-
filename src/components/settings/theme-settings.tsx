'use client';

import { MoonStar, Settings2, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleRow, SettingsSectionCard } from './settings-shared';
import type { AppPreferences, ResolvedTheme, ThemePreference } from '@/lib/preferences';

type ThemeSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
  setTheme: (theme: ThemePreference) => void;
  resolvedTheme: ResolvedTheme;
};

export function ThemeSettings({ preferences, setPreference, setTheme, resolvedTheme }: ThemeSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="Application" title="Operations control surface" description="Every control updates the current workspace state and persists preferences locally.">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <ToggleRow label="Dark / Light Theme" description="Switch the global appearance instantly." checked={preferences.theme === 'dark'} onChange={(checked) => setTheme(checked ? 'dark' : 'light')} />
          <ToggleRow label="Compact Dashboard Mode" description="Tighten spacing for dense monitoring views." checked={preferences.compactMode} onChange={(checked) => setPreference('compactMode', checked)} />
          <ToggleRow label="Animation On / Off" description="Pause motion for calmer operations." checked={preferences.animationsEnabled} onChange={(checked) => setPreference('animationsEnabled', checked)} />
          <ToggleRow label="Sound Effects On / Off" description="Enable subtle UI feedback." checked={preferences.soundEffectsEnabled} onChange={(checked) => setPreference('soundEffectsEnabled', checked)} />
        </div>
        <div className="space-y-3">
          <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-foreground">Full Screen Dashboard</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Expand the command center to the current viewport.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => document.documentElement.requestFullscreen?.().catch(() => undefined)}>
                <Settings2 className="mr-2 h-4 w-4" /> Full Screen
              </Button>
            </div>
          </div>
          <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
            <p className="text-sm font-medium text-foreground">Theme switcher</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setTheme('dark')} className={`rounded-full border px-3 py-2 text-sm transition-all ${resolvedTheme === 'dark' ? 'border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(0,174,239,0.16)]' : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'}`}><MoonStar className="mr-2 inline h-4 w-4" />Dark</button>
              <button type="button" onClick={() => setTheme('light')} className={`rounded-full border px-3 py-2 text-sm transition-all ${resolvedTheme === 'light' ? 'border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(0,174,239,0.16)]' : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'}`}><Sun className="mr-2 inline h-4 w-4" />Light</button>
              <button type="button" onClick={() => setTheme('system')} className={`rounded-full border px-3 py-2 text-sm transition-all ${preferences.theme === 'system' ? 'border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(0,174,239,0.16)]' : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'}`}>System</button>
            </div>
          </div>
        </div>
      </div>
    </SettingsSectionCard>
  );
}
