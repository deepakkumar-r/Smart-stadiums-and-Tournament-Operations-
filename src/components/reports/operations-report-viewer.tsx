'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, FileText, Loader2, Printer, RefreshCw, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { SectionHeader } from '@/components/ui/section-header';
import { StatusGlow } from '@/components/ui/status-glow';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import { copyReportToClipboard, downloadJsonReport, exportReportAsPdf, printReport } from '@/lib/report-export';
import type { OperationsReportResult } from '@/lib/report-types';

type OperationsReportViewerProps = {
  dashboard: DashboardSnapshot;
};

const reportSections: Array<{ key: keyof OperationsReportResult; title: string; isList?: boolean }> = [
  { key: 'stadiumOverview', title: 'Stadium Overview' },
  { key: 'crowdAnalysis', title: 'Crowd Analysis' },
  { key: 'gatePerformance', title: 'Gate Performance' },
  { key: 'volunteerDeploymentSummary', title: 'Volunteer Deployment Summary' },
  { key: 'securitySummary', title: 'Security Summary' },
  { key: 'medicalSummary', title: 'Medical Summary' },
  { key: 'transportationStatus', title: 'Transportation Status' },
  { key: 'sustainabilitySummary', title: 'Sustainability Summary' },
  { key: 'aiOperationalRecommendations', title: 'AI Operational Recommendations', isList: true },
  { key: 'highestRiskAreas', title: 'Highest Risk Areas', isList: true },
  { key: 'suggestedNextActions', title: 'Suggested Next Actions', isList: true },
];

function formatGeneratedAt(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function OperationsReportViewer({ dashboard }: OperationsReportViewerProps) {
  const [report, setReport] = useState<OperationsReportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const inFlightRef = useRef(false);

  const generateReport = useCallback(async () => {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'report', dashboard }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok || !payload?.data) {
        throw new Error(payload?.error ?? 'Unable to generate operations report.');
      }

      setReport(payload.data as OperationsReportResult);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to generate operations report.');
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }, [dashboard]);

  useEffect(() => {
    void generateReport();
  }, [generateReport]);

  const handleCopy = async () => {
    if (!report) {
      return;
    }

    await copyReportToClipboard(report, formatGeneratedAt(report.generatedAt), report.source);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (loading && !report) {
    return (
      <Card className="premium-card">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm text-muted">Generating AI operations report from live dashboard data...</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error && !report) {
    return (
      <EmptyState
        title="Report generation failed"
        description={error}
        actionLabel="Retry report generation"
        onAction={() => void generateReport()}
        icon={<FileText className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  if (!report) {
    return null;
  }

  const sourceBadge = report.source === 'fallback'
    ? { label: 'Demo Mode', variant: 'warning' as const }
    : { label: 'Live Gemini AI', variant: 'success' as const };

  return (
    <div className="space-y-6">
      <Card className="premium-card">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={sourceBadge.variant}>{sourceBadge.label}</Badge>
              <Badge variant="outline">Confidence {report.confidenceScore}%</Badge>
              <StatusGlow status="live" label="Report ready" />
            </div>
            <SectionHeader
              eyebrow="AI Operations Report"
              title="Professional stadium operations briefing"
              description={`Generated ${formatGeneratedAt(report.generatedAt)} from the current dashboard snapshot.`}
            />
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Report actions">
            <Button variant="outline" onClick={() => void generateReport()} disabled={loading} aria-label="Generate report">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Generate Report
            </Button>
            <Button variant="outline" onClick={() => void handleCopy()} aria-label="Copy report">
              {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button variant="outline" onClick={() => downloadJsonReport(report, formatGeneratedAt(report.generatedAt), report.source)} aria-label="Download JSON">
              <Download className="mr-2 h-4 w-4" />
              JSON
            </Button>
            <Button variant="outline" onClick={() => printReport('operations-report-content')} aria-label="Print report">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button onClick={() => exportReportAsPdf('operations-report-content')} aria-label="Export PDF">
              <Sparkles className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning-foreground" role="alert">
          {error}
        </div>
      ) : null}

      <div id="operations-report-content" className="grid gap-4 md:grid-cols-2" role="region" aria-label="Operations report content">
        {reportSections.map((section, index) => {
          const value = report[section.key];

          return (
            <motion.div
              key={section.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.3 }}
              className={section.isList ? 'md:col-span-2' : ''}
            >
              <Card className="premium-card h-full">
                <CardContent className="space-y-3 p-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted">{section.title}</h3>
                  {section.isList && Array.isArray(value) ? (
                    <ul className="space-y-2 text-sm leading-6 text-foreground/85">
                      {value.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm leading-6 text-foreground/85">{String(value)}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        <Card className="premium-card md:col-span-2">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted">AI Confidence Score</p>
              <p className="mt-2 font-stat text-4xl text-foreground">{report.confidenceScore}%</p>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted">
              Confidence reflects how strongly the current dashboard snapshot supports these operational conclusions.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
