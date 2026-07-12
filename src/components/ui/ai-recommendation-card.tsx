'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles, ShieldAlert, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePreferences } from '@/components/theme/theme-provider';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import type { StadiumInsight } from '@/lib/gemini-types';

type AIRecommendationCardProps = {
  dashboard: DashboardSnapshot;
};

type StadiumInsightView = StadiumInsight & {
  source?: 'gemini' | 'fallback';
};

const priorityTone: Record<StadiumInsight['priority'], 'primary' | 'success' | 'warning' | 'danger'> = {
  Critical: 'danger',
  High: 'warning',
  Elevated: 'primary',
  Standard: 'success',
};

function getSourceBadge(source?: StadiumInsightView['source']) {
  return source === 'fallback'
    ? { label: 'Demo Mode • Simulated AI Recommendation', variant: 'warning' as const }
    : { label: 'Live Gemini AI', variant: 'success' as const };
}

export function AIRecommendationCard({ dashboard }: AIRecommendationCardProps) {
  const { preferences } = usePreferences();
  const [insight, setInsight] = useState<StadiumInsightView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inFlightRef = useRef(false);

  const requestBody = useMemo(
    () =>
      JSON.stringify({
        mode: 'hero',
        dashboard,
      }),
    [dashboard],
  );

  const generateInsights = useCallback(async () => {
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
        body: requestBody,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok || !payload?.data) {
        throw new Error(payload?.error ?? 'Gemini returned an invalid recommendation.');
      }

      setInsight(payload.data as StadiumInsightView);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load AI recommendation.');
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }, [requestBody]);

  const confidenceScore = insight?.confidenceScore ?? 0;
  const priority = insight?.priority ?? 'Standard';
  const sourceBadge = getSourceBadge(insight?.source);

  if (!preferences.aiRecommendationsEnabled) {
    return (
      <div className="rounded-[2rem] border border-border/70 bg-card/90 p-6 text-sm text-muted-foreground shadow-[0_20px_60px_rgba(2,8,23,0.12)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">AI recommendations</p>
        <p className="mt-2">The recommendation engine is currently disabled in Settings. Re-enable it to resume live operational guidance.</p>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/95 shadow-[0_32px_90px_rgba(2,8,23,0.18)]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,174,239,0.2),transparent_28%),radial-gradient(circle_at_12%_18%,rgba(40,199,111,0.12),transparent_20%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00AEEF] to-transparent opacity-60" />
      <Card className="relative border-0 bg-transparent shadow-none">
        <CardContent className="space-y-6 p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-border/70 bg-muted/40 p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-muted-foreground">AI Recommendation Engine</p>
              <p className="mt-1 text-sm leading-6 text-foreground/80">Generate a fresh operational recommendation from the current stadium snapshot.</p>
            </div>
            <Button onClick={generateInsights} disabled={loading} className="min-w-[190px]">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {loading ? 'Analyzing Stadium...' : insight ? 'Generate New AI Insights' : 'Generate AI Insights'}
            </Button>
          </div>

          {error ? (
            <div className="rounded-[1.5rem] border border-destructive/20 bg-card/80 p-5 text-sm leading-6 text-foreground/80">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-destructive">Gemini unavailable</p>
              <p className="mt-2">{error}</p>
            </div>
          ) : insight ? (
            <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-4 rounded-[1.5rem] border border-border/70 bg-muted/40 p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  <ShieldAlert className="h-4 w-4 text-[#FF9F43]" /> Stadium Summary
                </div>
                <p className="text-sm leading-6 text-foreground/80">{insight.stadiumSummary}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border/70 bg-card/80 p-4">
                    <p className="mb-2 text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Prediction</p>
                    <p className="text-sm leading-6 text-foreground/80">{insight.prediction}</p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-card/80 p-4">
                    <p className="mb-2 text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Reasoning</p>
                    <p className="text-sm leading-6 text-foreground/80">{insight.reasoning}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-[1.5rem] border border-border/70 bg-muted/40 p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-[#00AEEF]" /> Tactical Focus
                </div>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-border/70 bg-card/80 p-4">
                    <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Recommended Actions</p>
                    <ul className="mt-2 space-y-2 text-sm leading-6 text-foreground/80">
                      {insight.recommendedActions.map((action) => (
                        <li key={action} className="flex gap-2">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#28C76F]" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-card/80 p-4">
                    <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Priority</p>
                    <div className="mt-3 flex items-center gap-3">
                      <Badge variant={priorityTone[priority]}>Priority {priority}</Badge>
                      <Badge variant={sourceBadge.variant} className="px-2 py-0.5 text-[10px] tracking-[0.12em]">
                        {sourceBadge.label}
                      </Badge>
                      <TrendingUp className="h-5 w-5 text-[#28C76F]" />
                      <span className="font-stat text-2xl font-semibold text-foreground">{confidenceScore}%</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button>Open response playbook</Button>
                  <Button variant="outline">Share with command desk</Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-border/70 bg-card/80 p-5 text-sm leading-6 text-foreground/80">
              No AI recommendation has been generated yet. Use the button above to analyze the current stadium conditions.
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
