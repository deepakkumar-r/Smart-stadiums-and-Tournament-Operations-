'use client';

import { Button } from '@/components/ui/button';
import { ToggleRow, SegmentedControl, SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type ReportsSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
  onGenerateReport: () => void;
};

export function ReportsSettings({ preferences, setPreference, onGenerateReport }: ReportsSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="Reports" title="Intelligence exports" description="Refine report generation and export defaults for the next briefing.">
      <div className="grid gap-3 lg:grid-cols-2">
        <ToggleRow label="Auto Generate Match Report" description="Generate reports from fresh dashboard data." checked={preferences.autoGenerateMatchReport} onChange={(checked) => setPreference('autoGenerateMatchReport', checked)} />
        <ToggleRow label="Include AI Recommendations" description="Add machine-generated guidance to the report." checked={preferences.includeAiRecommendations} onChange={(checked) => setPreference('includeAiRecommendations', checked)} />
        <ToggleRow label="Include Sustainability Metrics" description="Add sustainability context to the report." checked={preferences.includeSustainabilityMetrics} onChange={(checked) => setPreference('includeSustainabilityMetrics', checked)} />
        <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
          <p className="text-sm font-medium text-foreground">Export Format</p>
          <SegmentedControl value={preferences.exportFormat} options={[{ label: 'PDF', value: 'pdf' }, { label: 'JSON', value: 'json' }]} onChange={(value) => setPreference('exportFormat', value as 'pdf' | 'json')} />
        </div>
      </div>
      <Button className="w-full justify-center" onClick={onGenerateReport}>Generate Report</Button>
    </SettingsSectionCard>
  );
}
