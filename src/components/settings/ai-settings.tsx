'use client';

import { Button } from '@/components/ui/button';
import { ToggleRow, SegmentedControl, SettingsSectionCard } from './settings-shared';
import type { AppPreferences, AiResponseMode } from '@/lib/preferences';

type AiSettingsProps = {
  preferences: AppPreferences;
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
  onResetConversation: () => void;
  onClearAiCache: () => void;
};

export function AiSettings({ preferences, setPreference, onResetConversation, onClearAiCache }: AiSettingsProps) {
  return (
    <SettingsSectionCard eyebrow="AI" title="Intelligence controls" description="Enable or disable the AI layer and tune response quality.">
      <div className="grid gap-3 lg:grid-cols-2">
        <ToggleRow label="Enable AI Recommendations" description="Toggle hero insight recommendations." checked={preferences.aiRecommendationsEnabled} onChange={(checked) => setPreference('aiRecommendationsEnabled', checked)} />
        <ToggleRow label="Enable AI Operations Assistant" description="Turn the assistant experience on or off." checked={preferences.aiAssistantEnabled} onChange={(checked) => setPreference('aiAssistantEnabled', checked)} />
        <ToggleRow label="Enable Demo Mode" description="Use fallback simulations when Gemini is unavailable." checked={preferences.demoMode} onChange={(checked) => setPreference('demoMode', checked)} />
        <ToggleRow label="Automatic AI Refresh" description="Re-request fresh guidance on a cadence." checked={preferences.aiRefreshEnabled} onChange={(checked) => setPreference('aiRefreshEnabled', checked)} />
      </div>
      <div className="space-y-3 rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
        <p className="text-sm font-medium text-foreground">AI Response Speed</p>
        <SegmentedControl value={preferences.aiResponseMode} options={[{ label: 'Fast', value: 'fast' }, { label: 'Balanced', value: 'balanced' }, { label: 'Detailed', value: 'detailed' }]} onChange={(value) => setPreference('aiResponseMode', value as AiResponseMode)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onResetConversation}>Reset AI Conversation</Button>
        <Button variant="outline" onClick={onClearAiCache}>Clear AI Cache</Button>
      </div>
    </SettingsSectionCard>
  );
}
