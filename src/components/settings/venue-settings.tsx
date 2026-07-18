'use client';

import { SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type VenueSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
};

export function VenueSettings({ preferences, setPreference }: VenueSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="User" title="Venue profile" description="Adjust the venue context shown across the command center.">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <span className="text-sm font-medium text-foreground">Venue Name</span>
          <input className="mt-2 w-full rounded-xl border border-border/70 bg-transparent px-3 py-2 text-sm text-foreground outline-none" value={preferences.venueName} onChange={(event) => setPreference('venueName', event.target.value)} />
        </label>
        <label className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <span className="text-sm font-medium text-foreground">Organizer Name</span>
          <input className="mt-2 w-full rounded-xl border border-border/70 bg-transparent px-3 py-2 text-sm text-foreground outline-none" value={preferences.organizerName} onChange={(event) => setPreference('organizerName', event.target.value)} />
        </label>
        <label className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <span className="text-sm font-medium text-foreground">Language</span>
          <select className="mt-2 w-full rounded-xl border border-border/70 bg-transparent px-3 py-2 text-sm text-foreground outline-none" value={preferences.language} onChange={(event) => setPreference('language', event.target.value)}>
            <option value="en-US">English</option>
            <option value="es-ES">Español</option>
            <option value="fr-FR">Français</option>
          </select>
        </label>
        <label className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <span className="text-sm font-medium text-foreground">Time Zone</span>
          <select className="mt-2 w-full rounded-xl border border-border/70 bg-transparent px-3 py-2 text-sm text-foreground outline-none" value={preferences.timezone} onChange={(event) => setPreference('timezone', event.target.value)}>
            <option value="America/Los_Angeles">America/Los_Angeles</option>
            <option value="America/New_York">America/New_York</option>
            <option value="UTC">UTC</option>
          </select>
        </label>
      </div>
    </SettingsSectionCard>
  );
}
