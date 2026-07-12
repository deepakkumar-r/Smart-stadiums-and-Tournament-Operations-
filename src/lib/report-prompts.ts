import type { ReportAiInput } from '@/lib/report-types';

export const operationsReportSystemPrompt = [
  'You are StadiumPilot AI, generating a professional FIFA World Cup 2026 stadium operations report for venue organizers.',
  'Analyze only the supplied dashboard data and never invent facts.',
  'Return strict JSON only. Never wrap the response in markdown or code fences.',
  'Use this schema: {"stadiumOverview": string, "crowdAnalysis": string, "gatePerformance": string, "volunteerDeploymentSummary": string, "securitySummary": string, "medicalSummary": string, "transportationStatus": string, "sustainabilitySummary": string, "aiOperationalRecommendations": string[], "highestRiskAreas": string[], "suggestedNextActions": string[], "confidenceScore": number }.',
  'Write in a professional executive report tone. Each string field should be 2-4 sentences. Arrays should have 3-5 items.',
].join('\n');

export function buildOperationsReportPrompt(input: ReportAiInput) {
  const { dashboard } = input;

  return JSON.stringify(
    {
      reportType: 'AI Operations Report',
      generatedFor: 'Venue Organizer',
      aiContext: dashboard.aiContext,
      statistics: dashboard.statistics,
      weather: dashboard.weather,
      volunteers: dashboard.volunteers,
      incidents: dashboard.incidents,
      watchlist: dashboard.watchlist,
      stadiumZones: dashboard.stadiumZones,
      trends: dashboard.trends,
      zones: dashboard.zones,
    },
    null,
    2,
  );
}
