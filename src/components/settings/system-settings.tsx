'use client';

import { Button } from '@/components/ui/button';
import { SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type SystemSettingsProps = {
  geminiStatus: {
    configured: boolean;
    model: string;
  };
  onRefresh: () => void;
  onReset: () => void;
  onRestoreDefaults: () => void;
};

export function SystemSettings({ geminiStatus, onRefresh, onReset, onRestoreDefaults }: SystemSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="System" title="Runtime status" description="Inspect current Gemini availability and quick actions.">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Gemini Connection Status</p>
          <p className="mt-2 text-sm text-foreground">{geminiStatus.configured ? 'Connected' : 'Demo Mode'}</p>
        </div>
        <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">AI Provider</p>
          <p className="mt-2 text-sm text-foreground">{geminiStatus.model}</p>
        </div>
        <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Current Model</p>
          <p className="mt-2 text-sm text-foreground">{geminiStatus.model}</p>
        </div>
        <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Application Version</p>
          <p className="mt-2 text-sm text-foreground">v1.0.0</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={onRefresh}>Refresh Dashboard</Button>
        <Button variant="outline" onClick={onReset}>Reset Application Settings</Button>
        <Button variant="outline" onClick={onRestoreDefaults}>Restore Default Settings</Button>
      </div>
    </SettingsSectionCard>
  );
}
