'use client';

import { ToggleRow, SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type NotificationSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
};

export function NotificationSettings({ preferences, setPreference }: NotificationSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="Notifications" title="Alert routing" description="Choose which operational events should surface in the workspace.">
      <div className="grid gap-3 lg:grid-cols-2">
        <ToggleRow label="Crowd Alerts" description="Crowd pressure events" checked={preferences.crowdAlertsEnabled} onChange={(checked) => setPreference('crowdAlertsEnabled', checked)} />
        <ToggleRow label="Medical Alerts" description="Medical incidents" checked={preferences.medicalAlertsEnabled} onChange={(checked) => setPreference('medicalAlertsEnabled', checked)} />
        <ToggleRow label="Security Alerts" description="Incident and security updates" checked={preferences.securityAlertsEnabled} onChange={(checked) => setPreference('securityAlertsEnabled', checked)} />
        <ToggleRow label="Transport Alerts" description="Transit and shuttle events" checked={preferences.transportAlertsEnabled} onChange={(checked) => setPreference('transportAlertsEnabled', checked)} />
        <ToggleRow label="Weather Alerts" description="Weather advisories" checked={preferences.weatherAlertsEnabled} onChange={(checked) => setPreference('weatherAlertsEnabled', checked)} />
        <ToggleRow label="Emergency Alerts" description="Critical escalation routes" checked={preferences.emergencyAlertsEnabled} onChange={(checked) => setPreference('emergencyAlertsEnabled', checked)} />
      </div>
    </SettingsSectionCard>
  );
}
