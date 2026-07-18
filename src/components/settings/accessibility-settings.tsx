'use client';

import { ToggleRow, SettingsSectionCard } from './settings-shared';
import type { AppPreferences } from '@/lib/preferences';

type AccessibilitySettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
};

export function AccessibilitySettings({ preferences, setPreference }: AccessibilitySettingsProps) {
  return (
    <SettingsSectionCard eyebrow="Accessibility" title="Inclusive interaction" description="Support keyboard and screen-reader workflows with stronger contrast and scaling.">
      <div className="grid gap-3 lg:grid-cols-2">
        <ToggleRow label="Large Text" description="Increase text scale for visibility." checked={preferences.largeText} onChange={(checked) => setPreference('largeText', checked)} />
        <ToggleRow label="High Contrast Mode" description="Increase contrast for critical content." checked={preferences.highContrast} onChange={(checked) => setPreference('highContrast', checked)} />
        <ToggleRow label="Reduced Motion" description="Minimize animated transitions." checked={preferences.reducedMotion} onChange={(checked) => setPreference('reducedMotion', checked)} />
        <ToggleRow label="Keyboard Navigation" description="Focus enhancement for keyboard users." checked={preferences.keyboardNavigationEnabled} onChange={(checked) => setPreference('keyboardNavigationEnabled', checked)} />
        <ToggleRow label="Screen Reader Mode" description="Improve reading semantics and announcements." checked={preferences.screenReaderMode} onChange={(checked) => setPreference('screenReaderMode', checked)} />
      </div>
    </SettingsSectionCard>
  );
}
