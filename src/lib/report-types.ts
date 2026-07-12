import type { DashboardSnapshot } from '@/lib/dashboard-types';

export type OperationsReport = {
  stadiumOverview: string;
  crowdAnalysis: string;
  gatePerformance: string;
  volunteerDeploymentSummary: string;
  securitySummary: string;
  medicalSummary: string;
  transportationStatus: string;
  sustainabilitySummary: string;
  aiOperationalRecommendations: string[];
  highestRiskAreas: string[];
  suggestedNextActions: string[];
  confidenceScore: number;
};

export type OperationsReportResult = OperationsReport & {
  source: 'gemini' | 'fallback';
  generatedAt: string;
};

export type ReportAiInput = {
  dashboard: DashboardSnapshot;
};
