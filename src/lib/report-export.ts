import type { OperationsReport } from '@/lib/report-types';

export function formatReportAsText(report: OperationsReport, generatedAt: string, source: string) {
  const sections = [
    ['Stadium Overview', report.stadiumOverview],
    ['Crowd Analysis', report.crowdAnalysis],
    ['Gate Performance', report.gatePerformance],
    ['Volunteer Deployment Summary', report.volunteerDeploymentSummary],
    ['Security Summary', report.securitySummary],
    ['Medical Summary', report.medicalSummary],
    ['Transportation Status', report.transportationStatus],
    ['Sustainability Summary', report.sustainabilitySummary],
    ['AI Operational Recommendations', report.aiOperationalRecommendations.map((item, index) => `${index + 1}. ${item}`).join('\n')],
    ['Highest Risk Areas', report.highestRiskAreas.map((item) => `• ${item}`).join('\n')],
    ['Suggested Next Actions', report.suggestedNextActions.map((item, index) => `${index + 1}. ${item}`).join('\n')],
    ['AI Confidence Score', `${report.confidenceScore}%`],
  ];

  const header = [
    'STADIUMPILOT AI — OPERATIONS REPORT',
    'FIFA World Cup 2026 Venue Operations',
    `Generated: ${generatedAt}`,
    `Source: ${source}`,
    '',
  ].join('\n');

  const body = sections.map(([title, content]) => `${title}\n${'-'.repeat(title.length)}\n${content}\n`).join('\n');

  return `${header}${body}`;
}

export function downloadJsonReport(report: OperationsReport, generatedAt: string, source: string) {
  const payload = {
    title: 'StadiumPilot AI Operations Report',
    generatedAt,
    source,
    report,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `stadiumpilot-report-${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function copyReportToClipboard(report: OperationsReport, generatedAt: string, source: string) {
  await navigator.clipboard.writeText(formatReportAsText(report, generatedAt, source));
}

export function printReport(elementId: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=1024,height=768');
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>StadiumPilot AI Operations Report</title>
        <style>
          body { font-family: Inter, system-ui, sans-serif; color: #0f172a; padding: 32px; line-height: 1.6; }
          h1 { font-size: 24px; margin-bottom: 8px; }
          h2 { font-size: 16px; margin-top: 24px; margin-bottom: 8px; color: #0369a1; }
          p, li { font-size: 14px; }
          ul { padding-left: 20px; }
          .meta { color: #64748b; font-size: 12px; margin-bottom: 24px; }
        </style>
      </head>
      <body>${element.innerHTML}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

export function exportReportAsPdf(elementId: string) {
  printReport(elementId);
}
