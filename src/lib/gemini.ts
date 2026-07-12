import { stadiumPilotSystemPrompt, operationsAssistantSystemPrompt, buildOperationsAssistantPrompt, buildStadiumPrompt, buildZonePrompt } from '@/lib/gemini-prompts';
import { buildOperationsReportPrompt, operationsReportSystemPrompt } from '@/lib/report-prompts';
import type { OperationsAssistantInput, StadiumAiInput, StadiumInsight, ZoneAiInput, ZoneInsight } from '@/lib/gemini-types';
import type { OperationsReport, OperationsReportResult, ReportAiInput } from '@/lib/report-types';

const geminiModel = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
const retryDelays = [1000, 2000, 4000];
const temporaryStatuses = new Set([429, 500, 502, 503, 504]);

type InsightSource = 'gemini' | 'fallback';

type StadiumInsightResult = StadiumInsight & { source: InsightSource };
type ZoneInsightResult = ZoneInsight & { source: InsightSource };

function extractJson(text: string) {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : text;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /network|fetch|timeout|invalid json|empty response/i.test(error.message) || /Gemini request failed \((429|500|502|503|504)\)/i.test(error.message);
}

function readStatistic(input: StadiumAiInput, label: string, fallback = 0) {
  return input.statistics.find((item) => item.label === label)?.value ?? fallback;
}

function getGatePressure(input: StadiumAiInput) {
  return input.stadiumZones.filter((zone) => zone.name.toLowerCase().includes('gate')).map((zone) => zone.crowdPercent);
}

function buildPriority(score: number): StadiumInsight['priority'] {
  if (score >= 85) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 50) return 'Elevated';
  return 'Standard';
}

function buildFallbackStadiumInsight(input: StadiumAiInput): StadiumInsightResult {
  const crowdDensity = readStatistic(input, 'Crowd Density', 0);
  const medicalAlerts = readStatistic(input, 'Medical Alerts', 0);
  const securityAlerts = readStatistic(input, 'Security Alerts', 0);
  const transportStatus = readStatistic(input, 'Transport Status', 0);
  const volunteerCount = input.volunteers.deployed;
  const gatePressure = getGatePressure(input);
  const peakZone = input.stadiumZones.reduce((best, zone) => (zone.crowdPercent > best.crowdPercent ? zone : best), input.stadiumZones[0]);
  const peakLoad = gatePressure.length > 0 ? Math.max(...gatePressure) : crowdDensity;
  const riskScore = Math.round((crowdDensity * 0.35) + (peakLoad * 0.35) + (securityAlerts * 7) + (medicalAlerts * 6) - (transportStatus * 0.12));

  const recommendedActions = [
    peakLoad >= 80 ? `Open an auxiliary lane at ${peakZone?.name ?? 'the busiest gate'}` : 'Maintain current entry flow and keep monitoring the next 10 minutes',
    volunteerCount < 140 ? 'Reassign extra volunteers to the busiest access routes' : 'Keep volunteer coverage focused on pressure points',
    medicalAlerts > 0 ? 'Keep the medical post visible near the main crowd path' : 'Maintain medical standby coverage for the next cycle',
    securityAlerts > 3 ? 'Increase steward presence around the highest pressure zones' : 'Keep security positioned for rapid escalation response',
  ];

  const confidenceScore = Math.max(58, Math.min(96, Math.round(72 + crowdDensity * 0.16 + peakLoad * 0.15 - medicalAlerts * 2)));

  return {
    stadiumSummary: `Crowd pressure is concentrated at ${peakZone?.name ?? 'the busiest gate'} with ${peakLoad}% load, while overall density sits at ${crowdDensity}%. Transport is ${transportStatus >= 80 ? 'stable' : 'sensitive'}, so the control room should prioritize lane balancing now.`,
    prediction: peakLoad >= 80
      ? 'Queue spillover is likely to intensify within the next 10 to 15 minutes if entry lanes stay unchanged.'
      : 'Conditions are manageable, but the venue should remain alert for a short-term increase in gate pressure.',
    reasoning: `The recommendation is based on ${crowdDensity}% crowd density, ${peakLoad}% peak gate occupancy, ${medicalAlerts} medical alerts, ${securityAlerts} security alerts, and ${volunteerCount} deployed volunteers. The data suggests the stadium can stay controlled, but the busiest gates need active intervention before the pressure shifts into a higher risk band.`,
    recommendedActions,
    priority: buildPriority(riskScore),
    confidenceScore,
    source: 'fallback',
  };
}

function buildFallbackZoneInsight(input: ZoneAiInput): ZoneInsightResult {
  const { zone, dashboard } = input;
  const medicalAlerts = readStatistic(dashboard, 'Medical Alerts', 0);
  const securityAlerts = readStatistic(dashboard, 'Security Alerts', 0);
  const transportStatus = readStatistic(dashboard, 'Transport Status', 0);
  const volunteerCount = dashboard.volunteers.deployed;

  const priority: ZoneInsight['priority'] = zone.status === 'red' || zone.crowdPercent >= 85
    ? 'Critical'
    : zone.crowdPercent >= 70
      ? 'High'
      : zone.crowdPercent >= 50
        ? 'Elevated'
        : 'Standard';

  const confidenceScore = Math.max(60, Math.min(96, Math.round(68 + zone.crowdPercent * 0.22 + securityAlerts * 2 - medicalAlerts * 1.5)));

  return {
    currentSituation: `${zone.name} is currently at ${zone.crowdPercent}% load and is classified as ${zone.status.toUpperCase()}. The area is manageable, but flow control needs to stay active while the broader stadium pressure remains elevated.`,
    possibleRisks: [
      zone.crowdPercent >= 80 ? 'Crowd compression may spill into adjacent lanes' : 'Short-term dwell-time increase if movement slows',
      securityAlerts > 3 ? 'Security teams may need to respond to nearby crowd migration' : 'Low but persistent re-routing pressure from adjacent zones',
      transportStatus < 70 ? 'Transport delays could feed additional arrivals into this zone' : 'Transport flow should stay stable if cadence holds',
    ],
    reasoning: `This zone analysis uses the zone load of ${zone.crowdPercent}%, ${volunteerCount} deployed volunteers, ${medicalAlerts} medical alerts, and ${securityAlerts} security alerts in the overall stadium snapshot. ${zone.note} indicates the control posture should stay proactive rather than reactive.`,
    recommendedActions: [
      zone.crowdPercent >= 80 ? 'Add a steward to the zone perimeter immediately' : 'Keep one steward positioned for rapid escalation',
      zone.crowdPercent >= 70 ? 'Maintain directional signage and discourage cross-flow' : 'Continue monitoring the zone on the next interval',
      zone.crowdPercent >= 60 ? 'Check adjacent routes for spillover pressure' : 'Leave current control measures in place',
    ],
    priority,
    confidenceScore,
    source: 'fallback',
  };
}

function buildFallbackAssistantInsight(input: OperationsAssistantInput): StadiumInsightResult {
  const latestQuestion = input.question.trim();
  const crowdDensity = readStatistic(input.dashboard, 'Crowd Density', 0);
  const medicalAlerts = readStatistic(input.dashboard, 'Medical Alerts', 0);
  const securityAlerts = readStatistic(input.dashboard, 'Security Alerts', 0);
  const transportStatus = readStatistic(input.dashboard, 'Transport Status', 0);
  const volunteerCount = input.dashboard.volunteers.deployed;
  const peakGate = input.dashboard.stadiumZones.reduce((best, zone) => (zone.crowdPercent > best.crowdPercent ? zone : best), input.dashboard.stadiumZones[0]);
  const peakLoad = peakGate?.crowdPercent ?? crowdDensity;
  const priorityScore = Math.round((crowdDensity * 0.35) + (peakLoad * 0.3) + (securityAlerts * 7) + (medicalAlerts * 6) - (transportStatus * 0.12));

  const responseHint = latestQuestion.toLowerCase().includes('gate')
    ? `Gate pressure is most concentrated at ${peakGate?.name ?? 'the busiest gate'}.`
    : latestQuestion.toLowerCase().includes('volunteer')
      ? 'Volunteer coverage should be shifted toward the busiest access routes.'
      : latestQuestion.toLowerCase().includes('emergency')
        ? 'The situation warrants a standby response plan focused on crowd control and medical readiness.'
        : 'The current operational posture is manageable but requires active monitoring.';

  return {
    stadiumSummary: `Operational summary: ${responseHint} The current stadium snapshot shows ${crowdDensity}% crowd density with ${securityAlerts} security alerts and ${medicalAlerts} medical alerts.`,
    prediction: peakLoad >= 80
      ? 'Crowd pressure is likely to intensify over the next 15 minutes unless the busiest entry lane is relieved.'
      : 'Conditions should stay manageable if current control measures remain in place.',
    reasoning: `This response uses the live stadium snapshot, the latest question, and the prior conversation context. ${input.dashboard.aiContext} The venue currently has ${volunteerCount} volunteers deployed, ${securityAlerts} security alerts, and transport status at ${transportStatus}%.`,
    recommendedActions: [
      peakLoad >= 80 ? `Prioritize ${peakGate?.name ?? 'the busiest gate'} for immediate flow control` : 'Keep monitoring the busiest access route',
      volunteerCount < 140 ? 'Reallocate volunteers toward crowd pressure points' : 'Maintain current volunteer distribution and monitor churn',
      medicalAlerts > 0 ? 'Keep medical support visible near the main pedestrian route' : 'Maintain medical readiness and monitor the next interval',
    ],
    priority: buildPriority(priorityScore),
    confidenceScore: Math.max(60, Math.min(96, Math.round(70 + crowdDensity * 0.16 + peakLoad * 0.14 - medicalAlerts * 2))),
    source: 'fallback',
  };
}

async function requestGeminiJson<T>(prompt: string, systemPrompt = stadiumPilotSystemPrompt, maxOutputTokens = 320): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const error = new Error(`Gemini request failed (${response.status}): ${errorText}`);

        if (temporaryStatuses.has(response.status) && attempt < retryDelays.length) {
          lastError = error;
          await sleep(retryDelays[attempt]);
          continue;
        }

        throw error;
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Gemini returned an empty response.');
      }

      try {
        return JSON.parse(extractJson(text)) as T;
      } catch {
        throw new Error('Gemini returned invalid JSON.');
      }
    } catch (error) {
      lastError = error;

      if (attempt < retryDelays.length && isRetryableError(error)) {
        await sleep(retryDelays[attempt]);
        continue;
      }

      break;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini request failed.');
}

async function runWithFallback<T>(
  runner: () => Promise<T>,
  fallback: () => T & { source: InsightSource },
): Promise<T & { source: InsightSource }> {
  try {
    const result = await runner();
    return { ...result, source: 'gemini' } as T & { source: InsightSource };
  } catch (error) {
    console.error('[StadiumPilot AI] Gemini request failed:', error);
    return fallback();
  }
}

export async function generateStadiumInsight(input: StadiumAiInput): Promise<StadiumInsightResult> {
  return runWithFallback(
    () => requestGeminiJson<StadiumInsight>(buildStadiumPrompt(input)),
    () => buildFallbackStadiumInsight(input),
  );
}

export async function generateZoneInsight(input: ZoneAiInput): Promise<ZoneInsightResult> {
  return runWithFallback(
    () => requestGeminiJson<ZoneInsight>(buildZonePrompt(input)),
    () => buildFallbackZoneInsight(input),
  );
}

export async function generateOperationsAssistantInsight(input: OperationsAssistantInput): Promise<StadiumInsightResult> {
  return runWithFallback(
    () => requestGeminiJson<StadiumInsight>(buildOperationsAssistantPrompt(input), operationsAssistantSystemPrompt),
    () => buildFallbackAssistantInsight(input),
  );
}

function buildFallbackOperationsReport(input: ReportAiInput): OperationsReportResult {
  const crowdDensity = readStatistic(input.dashboard, 'Crowd Density', 0);
  const medicalAlerts = readStatistic(input.dashboard, 'Medical Alerts', 0);
  const securityAlerts = readStatistic(input.dashboard, 'Security Alerts', 0);
  const transportStatus = readStatistic(input.dashboard, 'Transport Status', 0);
  const peakZone = input.dashboard.stadiumZones.reduce((best, zone) => (zone.crowdPercent > best.crowdPercent ? zone : best), input.dashboard.stadiumZones[0]);
  const peakLoad = peakZone?.crowdPercent ?? crowdDensity;
  const riskZones = input.dashboard.stadiumZones
    .filter((zone) => zone.status === 'red' || zone.crowdPercent >= 75)
    .map((zone) => `${zone.name} (${zone.crowdPercent}% load, ${zone.status})`);
  const confidenceScore = Math.max(62, Math.min(96, Math.round(74 + crowdDensity * 0.12 + peakLoad * 0.1 - medicalAlerts * 2)));

  return {
    stadiumOverview: `${input.dashboard.aiContext} Overall crowd density is ${crowdDensity}% with transport holding at ${transportStatus}% efficiency across the venue.`,
    crowdAnalysis: `Crowd pressure is concentrated around ${peakZone?.name ?? 'primary access routes'} at ${peakLoad}% occupancy. Movement patterns suggest inbound flow remains active with moderate dwell-time risk near high-density concourses.`,
    gatePerformance: input.dashboard.stadiumZones
      .filter((zone) => zone.name.toLowerCase().includes('gate'))
      .map((zone) => `${zone.name}: ${zone.crowdPercent}% (${zone.status})`)
      .join('. ') + '. Gate balancing should remain the primary control objective.',
    volunteerDeploymentSummary: `${input.dashboard.volunteers.deployed} volunteers are deployed, ${input.dashboard.volunteers.onDuty} on duty, and ${input.dashboard.volunteers.standby} on standby. Next shift change: ${input.dashboard.volunteers.nextShift}.`,
    securitySummary: `${securityAlerts} active security alerts require steward attention. Priority zones should maintain visible security presence with escalation paths to the command desk.`,
    medicalSummary: `${medicalAlerts} medical alerts are active. Medical posts should remain visible along primary pedestrian corridors with rapid response readiness.`,
    transportationStatus: `Transport status is at ${transportStatus}% with ${input.dashboard.weather.condition} conditions (${input.dashboard.weather.temperature}). ${input.dashboard.weather.advisory}`,
    sustainabilitySummary: 'Energy and waste operations remain within expected match-day parameters. Crowd routing efficiency supports lower congestion-related energy use at high-traffic gates.',
    aiOperationalRecommendations: [
      peakLoad >= 80 ? `Open auxiliary lane support at ${peakZone?.name ?? 'the busiest gate'}` : 'Maintain current gate flow and monitor the next 15-minute interval',
      input.dashboard.volunteers.deployed < 140 ? 'Reallocate volunteers toward highest-pressure access routes' : 'Hold volunteer distribution and monitor churn',
      securityAlerts > 3 ? 'Increase steward density in escalation watch zones' : 'Keep security posture steady with rapid escalation readiness',
    ],
    highestRiskAreas: riskZones.length > 0 ? riskZones : input.dashboard.watchlist.map((item) => `${item.zone} — ${item.status}`),
    suggestedNextActions: [
      'Brief gate leads on the next crowd movement interval',
      'Confirm medical and security standby positions',
      'Review transport cadence against inbound arrival forecast',
      'Update command desk watchlist with current escalation items',
    ],
    confidenceScore,
    source: 'fallback',
    generatedAt: new Date().toISOString(),
  };
}

export async function generateOperationsReport(input: ReportAiInput): Promise<OperationsReportResult> {
  return runWithFallback(
    async () => {
      const report = await requestGeminiJson<OperationsReport>(buildOperationsReportPrompt(input), operationsReportSystemPrompt, 1024);
      return { ...report, generatedAt: new Date().toISOString() };
    },
    () => buildFallbackOperationsReport(input),
  );
}

export function getGeminiStatus() {
  return {
    configured: Boolean(process.env.GEMINI_API_KEY),
    model: geminiModel,
    demoMode: !process.env.GEMINI_API_KEY,
  };
}
