import type { AssistantMessage, OperationsAssistantInput, StadiumAiInput, ZoneAiInput } from '@/lib/gemini-types';

export const stadiumPilotSystemPrompt = [
  'You are StadiumPilot AI, an experienced stadium operations manager for FIFA World Cup 2026.',
  'Analyze only the supplied data and never invent facts.',
  'Do not behave like a chatbot. Make operational decisions.',
  'Always explain reasoning and return strict JSON only.',
  'Never wrap the response in markdown or code fences.',
  'Use this schema for stadium analysis: {"stadiumSummary": string, "prediction": string, "reasoning": string, "recommendedActions": string[], "priority": "Critical"|"High"|"Elevated"|"Standard", "confidenceScore": number }.',
  'Use this schema for zone analysis: {"currentSituation": string, "possibleRisks": string[], "reasoning": string, "recommendedActions": string[], "priority": "Critical"|"High"|"Elevated"|"Standard", "confidenceScore": number }.',
].join('\n');

export const operationsAssistantSystemPrompt = [
  'You are StadiumPilot AI Operations Assistant for venue organizers.',
  'Answer only stadium operations questions and refuse unrelated topics by redirecting back to operations.',
  'Use the current dashboard snapshot and the prior conversation context to answer follow-up questions.',
  'Be concise, decisive, and operationally grounded.',
  'Return strict JSON only.',
  'Never wrap the response in markdown or code fences.',
  'Use this schema: {"stadiumSummary": string, "prediction": string, "reasoning": string, "recommendedActions": string[], "priority": "Critical"|"High"|"Elevated"|"Standard", "confidenceScore": number }.',
].join('\n');

export function buildStadiumPrompt(input: StadiumAiInput) {
  return JSON.stringify(
    {
      crowdDensity: input.statistics.find((item) => item.label === 'Crowd Density')?.value ?? input.statistics[1]?.value ?? 0,
      gateOccupancy: input.stadiumZones.filter((zone) => zone.name.startsWith('Gate')).map((zone) => ({ name: zone.name, crowdPercent: zone.crowdPercent, status: zone.status })),
      weather: input.weather,
      volunteerCount: input.volunteers.deployed,
      medicalAlerts: input.statistics.find((item) => item.label === 'Medical Alerts')?.value ?? 0,
      securityAlerts: input.statistics.find((item) => item.label === 'Security Alerts')?.value ?? 0,
      transportStatus: input.statistics.find((item) => item.label === 'Transport Status')?.delta ?? 'Unknown',
      incidents: input.incidents,
      watchlist: input.watchlist,
      zones: input.stadiumZones,
    },
    null,
    2,
  );
}

export function buildZonePrompt(input: ZoneAiInput) {
  return JSON.stringify(
    {
      zone: input.zone,
      nearbyWeather: input.dashboard.weather,
      staffing: input.dashboard.volunteers,
      relevantIncidents: input.dashboard.incidents,
      stadiumPressure: input.dashboard.statistics,
    },
    null,
    2,
  );
}

function buildConversationHistory(messages: AssistantMessage[]) {
  return messages.slice(-6).map((message) => ({ role: message.role, content: message.content }));
}

export function buildOperationsAssistantPrompt(input: OperationsAssistantInput) {
  return JSON.stringify(
    {
      question: input.question,
      conversationHistory: buildConversationHistory(input.messages),
      dashboard: {
        aiContext: input.dashboard.aiContext,
        weather: input.dashboard.weather,
        volunteers: input.dashboard.volunteers,
        statistics: input.dashboard.statistics,
        incidents: input.dashboard.incidents,
        watchlist: input.dashboard.watchlist,
        stadiumZones: input.dashboard.stadiumZones,
      },
    },
    null,
    2,
  );
}
