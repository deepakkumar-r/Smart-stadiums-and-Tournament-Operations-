import type { DashboardSnapshot, StadiumZone } from '@/lib/dashboard-types';

export type GeminiPriority = 'Critical' | 'High' | 'Elevated' | 'Standard';

export type StadiumInsight = {
  stadiumSummary: string;
  prediction: string;
  reasoning: string;
  recommendedActions: string[];
  priority: GeminiPriority;
  confidenceScore: number;
};

export type ZoneInsight = {
  currentSituation: string;
  possibleRisks: string[];
  reasoning: string;
  recommendedActions: string[];
  priority: GeminiPriority;
  confidenceScore: number;
};

export type StadiumAiInput = DashboardSnapshot;

export type ZoneAiInput = {
  zone: StadiumZone;
  dashboard: DashboardSnapshot;
};

export type AssistantMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type OperationsAssistantInput = {
  dashboard: DashboardSnapshot;
  question: string;
  messages: AssistantMessage[];
};
