import type { Page } from '@playwright/test';

export async function mockApiInsights(page: Page) {
  await page.route('**/api/insights', async (route) => {
    if (route.request().method() !== 'POST') {
      return route.continue();
    }
    const postData = route.request().postDataJSON() || {};
    const mode = postData.mode;

    if (mode === 'report') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            stadiumOverview: "North Gate is under watch while other gates are currently stable.",
            crowdAnalysis: "Crowd density is elevated at primary ingress gates.",
            gatePerformance: "Gate A: 32% (green). Gate B: 74% (yellow). Gate C: 86% (red). Gate D: 47% (green).",
            volunteerDeploymentSummary: "132 deployed volunteers focus on active gates.",
            securitySummary: "5 active security alerts are logged.",
            medicalSummary: "3 medical alerts are active.",
            transportationStatus: "Transport is at 92% efficiency.",
            sustainabilitySummary: "Operations support sustainability targets.",
            aiOperationalRecommendations: [
              "Open auxiliary lane support at Gate C",
              "Hold volunteer distribution and monitor churn"
            ],
            highestRiskAreas: ["Gate C (86% load, red)"],
            suggestedNextActions: [
              "Confirm medical and security standby positions",
              "Update command desk watchlist"
            ],
            confidenceScore: 89,
            source: "gemini",
            generatedAt: new Date().toISOString()
          }
        })
      });
    } else if (mode === 'assistant') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            stadiumSummary: "Operations assistant analyzed gate pressure and recommends reassigning marshals.",
            prediction: "Gate pressure will hold if flow rates remain steady.",
            reasoning: "High volunteer coverage at the gate mitigates the congestion.",
            recommendedActions: ["Maintain volunteer deployment", "Monitor secondary access corridors"],
            priority: "Elevated",
            confidenceScore: 92
          }
        })
      });
    } else if (mode === 'zone') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            currentSituation: "Zone is experiencing steady flow rates.",
            possibleRisks: ["Crowd compression at exit lanes"],
            reasoning: "Volunteers are deployed and active.",
            recommendedActions: ["Maintain steward deployment"],
            priority: "Standard",
            confidenceScore: 85
          }
        })
      });
    } else {
      // Default: mode === 'hero' or not specified
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            stadiumSummary: "North Gate queue pressure is elevated; keep monitoring concourse density.",
            prediction: "High pressure likely in 15 minutes.",
            reasoning: "Arriving spectator volume exceeds current entry lane cadence.",
            recommendedActions: ["Open one auxiliary lane at North Gate", "Shift stewards to high density concourse"],
            priority: "High",
            confidenceScore: 87
          }
        })
      });
    }
  });
}
