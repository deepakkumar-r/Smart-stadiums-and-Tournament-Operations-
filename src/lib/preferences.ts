export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type AiResponseMode = 'balanced' | 'fast' | 'detailed';

export type AppPreferences = {
  theme: ThemePreference;
  animationsEnabled: boolean;
  compactMode: boolean;
  soundEffectsEnabled: boolean;
  autoRefreshInterval: number;
  liveDataEnabled: boolean;
  notificationsEnabled: boolean;
  language: string;
  timezone: string;
  reducedMotion: boolean;
  highContrast: boolean;
  aiResponseMode: AiResponseMode;
  aiRecommendationsEnabled: boolean;
  aiAssistantEnabled: boolean;
  demoMode: boolean;
  aiRefreshEnabled: boolean;
  crowdHeatmapEnabled: boolean;
  zoneHighlightEnabled: boolean;
  weatherWidgetEnabled: boolean;
  crowdPredictionEnabled: boolean;
  transportStatusEnabled: boolean;
  sustainabilityWidgetEnabled: boolean;
  crowdAlertsEnabled: boolean;
  medicalAlertsEnabled: boolean;
  securityAlertsEnabled: boolean;
  transportAlertsEnabled: boolean;
  weatherAlertsEnabled: boolean;
  emergencyAlertsEnabled: boolean;
  largeText: boolean;
  keyboardNavigationEnabled: boolean;
  screenReaderMode: boolean;
  autoGenerateMatchReport: boolean;
  includeAiRecommendations: boolean;
  includeSustainabilityMetrics: boolean;
  exportFormat: 'pdf' | 'json';
  venueName: string;
  organizerName: string;
};

export const PREFERENCES_STORAGE_KEY = 'stadiumpilot-preferences';
export const AI_CACHE_STORAGE_KEY = 'stadiumpilot-ai-cache';

export const defaultPreferences: AppPreferences = {
  theme: 'system',
  animationsEnabled: true,
  compactMode: false,
  soundEffectsEnabled: true,
  autoRefreshInterval: 30,
  liveDataEnabled: true,
  notificationsEnabled: true,
  language: 'en-US',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  reducedMotion: false,
  highContrast: false,
  aiResponseMode: 'balanced',
  aiRecommendationsEnabled: true,
  aiAssistantEnabled: true,
  demoMode: true,
  aiRefreshEnabled: true,
  crowdHeatmapEnabled: true,
  zoneHighlightEnabled: true,
  weatherWidgetEnabled: true,
  crowdPredictionEnabled: true,
  transportStatusEnabled: true,
  sustainabilityWidgetEnabled: true,
  crowdAlertsEnabled: true,
  medicalAlertsEnabled: true,
  securityAlertsEnabled: true,
  transportAlertsEnabled: true,
  weatherAlertsEnabled: true,
  emergencyAlertsEnabled: true,
  largeText: false,
  keyboardNavigationEnabled: true,
  screenReaderMode: false,
  autoGenerateMatchReport: true,
  includeAiRecommendations: true,
  includeSustainabilityMetrics: true,
  exportFormat: 'pdf',
  venueName: 'North Star Arena',
  organizerName: 'Mina Alvarez',
};

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'system') {
    if (typeof window === 'undefined') {
      return 'dark';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return preference;
}

export function readPreferences(): AppPreferences {
  if (typeof window === 'undefined') {
    return defaultPreferences;
  }

  try {
    const stored = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!stored) {
      return defaultPreferences;
    }

    return { ...defaultPreferences, ...JSON.parse(stored) };
  } catch {
    return defaultPreferences;
  }
}

export function writePreferences(preferences: Partial<AppPreferences>) {
  if (typeof window === 'undefined') {
    return readPreferences();
  }

  const next = { ...readPreferences(), ...preferences };
  window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearAiCache() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(AI_CACHE_STORAGE_KEY);
  window.sessionStorage.removeItem(AI_CACHE_STORAGE_KEY);
}
