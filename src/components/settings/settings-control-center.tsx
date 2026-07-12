'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronRight, MoonStar, RefreshCw, RotateCcw, Settings2, Sparkles, Sun, Volume2, VolumeX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { usePreferences } from '@/components/theme/theme-provider';
import { clearAiCache, defaultPreferences, type AppPreferences, type AiResponseMode } from '@/lib/preferences';
import { getGeminiStatus } from '@/lib/gemini';

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex min-h-[4.5rem] items-center justify-between gap-3 rounded-[1.2rem] border border-border/70 bg-card/80 px-4 py-3 transition-all duration-200 hover:border-primary/20">
      <div className="min-w-0 flex-1 pr-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-[10px] font-semibold uppercase tracking-[0.24em] ${checked ? 'text-muted-foreground' : 'text-[#EA5455]'}`}>OFF</span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-7 w-14 items-center rounded-full border border-border/70 p-1 shadow-inner transition-all duration-300 ${checked ? 'bg-[linear-gradient(90deg,rgba(0,174,239,0.28),rgba(40,199,111,0.28))] shadow-[0_0_20px_rgba(0,174,239,0.14)]' : 'bg-[linear-gradient(90deg,rgba(234,84,85,0.18),rgba(255,159,67,0.16))] shadow-[0_0_15px_rgba(234,84,85,0.12)]'}`}
        >
          <motion.span initial={false} animate={{ x: checked ? 28 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full bg-background shadow-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${checked ? 'bg-[#28C76F]' : 'bg-[#EA5455]'}`} />
          </motion.span>
        </button>
        <span className={`text-[10px] font-semibold uppercase tracking-[0.24em] ${checked ? 'text-[#28C76F]' : 'text-muted-foreground'}`}>ON</span>
      </div>
    </div>
  );
}

function SegmentedControl({ value, options, onChange }: { value: string; options: Array<{ label: string; value: string }>; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button key={option.value} type="button" onClick={() => onChange(option.value)} className={`rounded-full border px-3 py-2 text-sm transition ${value === option.value ? 'border-primary bg-primary/10 text-primary' : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsControlCenter() {
  const { preferences, updatePreferences, setTheme, resolvedTheme, clearAiCache } = usePreferences();
  const [refreshKey, setRefreshKey] = useState(0);
  const [geminiStatus, setGeminiStatus] = useState({
  configured: false,
  model: "Unknown",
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

  return (
    <div className="space-y-5">
      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="Application" title="Operations control surface" description="Every control updates the current workspace state and persists preferences locally." />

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
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="AI" title="Intelligence controls" description="Enable or disable the AI layer and tune response quality." />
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
            <Button variant="outline" onClick={() => window.dispatchEvent(new Event('reset-conversation'))}>Reset AI Conversation</Button>
            <Button variant="outline" onClick={handleClearAiCache}>Clear AI Cache</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="Dashboard" title="Live operations widgets" description="Toggle the visual layers that make the event floor easier to inspect." />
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
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="Notifications" title="Alert routing" description="Choose which operational events should surface in the workspace." />
          <div className="grid gap-3 lg:grid-cols-2">
            <ToggleRow label="Crowd Alerts" description="Crowd pressure events" checked={preferences.crowdAlertsEnabled} onChange={(checked) => setPreference('crowdAlertsEnabled', checked)} />
            <ToggleRow label="Medical Alerts" description="Medical incidents" checked={preferences.medicalAlertsEnabled} onChange={(checked) => setPreference('medicalAlertsEnabled', checked)} />
            <ToggleRow label="Security Alerts" description="Incident and security updates" checked={preferences.securityAlertsEnabled} onChange={(checked) => setPreference('securityAlertsEnabled', checked)} />
            <ToggleRow label="Transport Alerts" description="Transit and shuttle events" checked={preferences.transportAlertsEnabled} onChange={(checked) => setPreference('transportAlertsEnabled', checked)} />
            <ToggleRow label="Weather Alerts" description="Weather advisories" checked={preferences.weatherAlertsEnabled} onChange={(checked) => setPreference('weatherAlertsEnabled', checked)} />
            <ToggleRow label="Emergency Alerts" description="Critical escalation routes" checked={preferences.emergencyAlertsEnabled} onChange={(checked) => setPreference('emergencyAlertsEnabled', checked)} />
          </div>
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="Accessibility" title="Inclusive interaction" description="Support keyboard and screen-reader workflows with stronger contrast and scaling." />
          <div className="grid gap-3 lg:grid-cols-2">
            <ToggleRow label="Large Text" description="Increase text scale for visibility." checked={preferences.largeText} onChange={(checked) => setPreference('largeText', checked)} />
            <ToggleRow label="High Contrast Mode" description="Increase contrast for critical content." checked={preferences.highContrast} onChange={(checked) => setPreference('highContrast', checked)} />
            <ToggleRow label="Reduced Motion" description="Minimize animated transitions." checked={preferences.reducedMotion} onChange={(checked) => setPreference('reducedMotion', checked)} />
            <ToggleRow label="Keyboard Navigation" description="Focus enhancement for keyboard users." checked={preferences.keyboardNavigationEnabled} onChange={(checked) => setPreference('keyboardNavigationEnabled', checked)} />
            <ToggleRow label="Screen Reader Mode" description="Improve reading semantics and announcements." checked={preferences.screenReaderMode} onChange={(checked) => setPreference('screenReaderMode', checked)} />
          </div>
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="Reports" title="Intelligence exports" description="Refine report generation and export defaults for the next briefing." />
          <div className="grid gap-3 lg:grid-cols-2">
            <ToggleRow label="Auto Generate Match Report" description="Generate reports from fresh dashboard data." checked={preferences.autoGenerateMatchReport} onChange={(checked) => setPreference('autoGenerateMatchReport', checked)} />
            <ToggleRow label="Include AI Recommendations" description="Add machine-generated guidance to the report." checked={preferences.includeAiRecommendations} onChange={(checked) => setPreference('includeAiRecommendations', checked)} />
            <ToggleRow label="Include Sustainability Metrics" description="Add sustainability context to the report." checked={preferences.includeSustainabilityMetrics} onChange={(checked) => setPreference('includeSustainabilityMetrics', checked)} />
            <div className="rounded-[1.2rem] border border-border/70 bg-[color:var(--surface-muted)] p-4">
              <p className="text-sm font-medium text-foreground">Export Format</p>
              <SegmentedControl value={preferences.exportFormat} options={[{ label: 'PDF', value: 'pdf' }, { label: 'JSON', value: 'json' }]} onChange={(value) => setPreference('exportFormat', value as 'pdf' | 'json')} />
            </div>
          </div>
          <Button className="w-full justify-center" onClick={() => window.dispatchEvent(new Event('generate-report'))}>Generate Report</Button>
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="User" title="Venue profile" description="Adjust the venue context shown across the command center." />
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
        </CardContent>
      </Card>

      <Card className="premium-card">
        <CardContent className="space-y-5 p-6">
          <SectionHeader eyebrow="System" title="Runtime status" description="Inspect current Gemini availability and quick actions." />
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
            <Button onClick={handleRefresh}>Refresh Dashboard</Button>
            <Button variant="outline" onClick={handleReset}>Reset Application Settings</Button>
            <Button variant="outline" onClick={() => updatePreferences(defaultPreferences)}>Restore Default Settings</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
