'use client';

import { ToggleRow, SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type DashboardSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
};

export function DashboardSettings({ preferences, setPreference }: DashboardSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="Dashboard" title="Live operations widgets" description="Toggle the visual layers that make the event floor easier to inspect.">
      <div className="grid gap-3 lg:grid-cols-2">
        <ToggleRow label="Live Data" description="Keep values streaming from the current snapshot." checked={preferences.liveDataEnabled} onChange={(checked) => setPreference('liveDataEnabled', checked)} />
        <ToggleRow label="Auto Refresh" description="Refresh the dashboard automatically." checked={preferences.animationsEnabled} onChange={(checked) => setPreference('animationsEnabled', checked)} />
        <ToggleRow label="Crowd Heatmap" description="Display occupancy heat pattern overlays." checked={preferences.crowdHeatmapEnabled} onChange={(checked) => setPreference('crowdHeatmapEnabled', checked)} />
        <ToggleRow label="Zone Highlight" description="Emphasise high-pressure zones." checked={preferences.zoneHighlightEnabled} onChange={(checked) => setPreference('zoneHighlightEnabled', checked)} />
        <ToggleRow label="Weather Widget" description="Display weather conditions in the shell." checked={preferences.weatherWidgetEnabled} onChange={(checked) => setPreference('weatherWidgetEnabled', checked)} />
        <ToggleRow label="Crowd Prediction" description="Surface predictive crowd guidance." checked={preferences.crowdPredictionEnabled} onChange={(checked) => setPreference('crowdPredictionEnabled', checked)} />
        <ToggleRow label="Transport Status" description="Toggle route health indicators." checked={preferences.transportStatusEnabled} onChange={(checked) => setPreference('transportStatusEnabled', checked)} />
        <ToggleRow label="Sustainability Widget" description="Expose sustainability metrics." checked={preferences.sustainabilityWidgetEnabled} onChange={(checked) => setPreference('sustainabilityWidgetEnabled', checked)} />
      </div>
      <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
        <p className="text-sm font-medium text-foreground">Refresh Interval</p>
        <input type="range" min="10" max="120" step="5" value={preferences.autoRefreshInterval} onChange={(event) => setPreference('autoRefreshInterval', Number(event.target.value))} className="mt-3 w-full accent-primary" aria-label="Refresh interval" />
        <p className="mt-2 text-sm text-muted-foreground">Current: {preferences.autoRefreshInterval}s</p>
      </div>
    </SettingsSectionCard>
  );
}
