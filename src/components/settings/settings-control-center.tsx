'use client';

import { useEffect, useState } from 'react';
import { usePreferences } from '@/components/theme/theme-provider';
import { defaultPreferences, type AppPreferences } from '@/lib/preferences';
import { getGeminiStatus } from '@/lib/gemini';
import { ThemeSettings } from './theme-settings';
import { AiSettings } from './ai-settings';
import { DashboardSettings } from './dashboard-settings';
import { NotificationSettings } from './notification-settings';
import { AccessibilitySettings } from './accessibility-settings';
import { ReportsSettings } from './reports-settings';
import { VenueSettings } from './venue-settings';
import { SystemSettings } from './system-settings';

export function SettingsControlCenter() {
  const { preferences, updatePreferences, setTheme, resolvedTheme, clearAiCache } = usePreferences();
  const [refreshKey, setRefreshKey] = useState(0);
  const [geminiStatus, setGeminiStatus] = useState({
    configured: false,
    model: 'Unknown',
  });

  useEffect(() => {
    setGeminiStatus(getGeminiStatus());
  }, [refreshKey]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('compact-mode', preferences.compactMode);
    root.style.setProperty('--font-scale', preferences.largeText ? '1.05' : '1');
  }, [preferences.compactMode, preferences.largeText]);

  const setPreference = <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => {
    updatePreferences({ [key]: value } as Partial<AppPreferences>);
  };

  const handleReset = () => {
    updatePreferences(defaultPreferences);
    setTheme('system');
  };

  const handleRefresh = () => setRefreshKey((value) => value + 1);

  const handleClearAiCache = () => {
    clearAiCache();
    window.dispatchEvent(new CustomEvent('ai-cache-cleared'));
  };

  const handleGenerateReport = () => {
    window.dispatchEvent(new Event('generate-report'));
  };

  return (
    <div className="space-y-5">
      <ThemeSettings preferences={preferences} setPreference={setPreference} setTheme={setTheme} resolvedTheme={resolvedTheme} />
      <AiSettings preferences={preferences} setPreference={setPreference} onResetConversation={() => window.dispatchEvent(new Event('reset-conversation'))} onClearAiCache={handleClearAiCache} />
      <DashboardSettings preferences={preferences} setPreference={setPreference} />
      <NotificationSettings preferences={preferences} setPreference={setPreference} />
      <AccessibilitySettings preferences={preferences} setPreference={setPreference} />
      <ReportsSettings preferences={preferences} setPreference={setPreference} onGenerateReport={handleGenerateReport} />
      <VenueSettings preferences={preferences} setPreference={setPreference} />
      <SystemSettings geminiStatus={geminiStatus} onRefresh={handleRefresh} onReset={handleReset} onRestoreDefaults={() => updatePreferences(defaultPreferences)} />
    </div>
  );
}
