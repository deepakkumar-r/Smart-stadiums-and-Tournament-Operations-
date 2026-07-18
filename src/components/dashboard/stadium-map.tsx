'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPinned } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SectionHeader } from '@/components/ui/section-header';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import type { DashboardSnapshot, StadiumZone } from '@/lib/dashboard-types';
import type { ZoneInsight } from '@/lib/gemini-types';
import { cn } from '@/lib/utils';

type StadiumMapProps = {
  zones: StadiumZone[];
  dashboard: DashboardSnapshot;
};

type ZoneInsightView = ZoneInsight & {
  source?: 'gemini' | 'fallback';
};

const statusStyles = {
  green: 'fill-[#28C76F] stroke-[#28C76F]/30',
  yellow: 'fill-[#FF9F43] stroke-[#FF9F43]/30',
  red: 'fill-[#EA5455] stroke-[#EA5455]/30',
} as const;

const statusTone = {
  green: 'success',
  yellow: 'warning',
  red: 'danger',
} as const;

export function StadiumMap({ zones, dashboard }: StadiumMapProps) {
  const [hoveredZone, setHoveredZone] = useState<StadiumZone | null>(zones[0] ?? null);
  const [selectedZone, setSelectedZone] = useState<StadiumZone | null>(null);
  const [insight, setInsight] = useState<ZoneInsightView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedZone) {
      setInsight(null);
      setError('');
      setLoading(false);
      return;
    }

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'zone', dashboard, zone: selectedZone }),
        });

        const payload = await response.json().catch(() => null);

        if (!response.ok || !payload?.ok || !payload?.data) {
          throw new Error(payload?.error ?? 'Gemini returned an invalid zone analysis.');
        }

        if (!cancelled) {
          setInsight(payload.data as ZoneInsightView);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to analyze zone.');
          setInsight(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [dashboard, selectedZone]);

  return (
    <Card>
      <CardContent className="space-y-5 p-6">
        <SectionHeader
          eyebrow="Stadium Map"
          title="Live stadium crowd map"
          description="Responsive SVG map with zone-level crowd status across gates, pitch, transport, and support zones."
          action={<Button variant="outline" size="sm"><MapPinned className="mr-2 h-4 w-4" /> Command view</Button>}
        />

        <div className="grid gap-4 xl:grid-cols-[1fr_250px]">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-border/70 bg-card/80 p-4">
            <div className="absolute left-4 top-4 z-10 rounded-2xl border border-border/70 bg-card/95 px-4 py-3 shadow-lg">
              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Hovered zone</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{hoveredZone?.name ?? 'None selected'}</p>
              <p className="text-xs text-muted-foreground">{hoveredZone ? `${hoveredZone.crowdPercent}% crowd load` : 'Move across a zone to inspect'}</p>
            </div>

            <svg viewBox="0 0 100 100" className="h-[420px] w-full">
              <defs>
                <linearGradient id="pitch" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#11304f" />
                  <stop offset="100%" stopColor="#0a1d34" />
                </linearGradient>
              </defs>

              <ellipse cx="50" cy="50" rx="46" ry="42" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
              <ellipse cx="50" cy="50" rx="38" ry="34" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />

              {zones.map((zone) => (
                <motion.g
                  key={zone.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.99 }}
                  onMouseEnter={() => setHoveredZone(zone)}
                  onFocus={() => setHoveredZone(zone)}
                  onClick={() => setSelectedZone(zone)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Inspect ${zone.name} zone`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedZone(zone);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    rx={zone.name === 'Main Pitch' ? 10 : 6}
                    className={cn(statusStyles[zone.status], 'stroke-[1.2] transition-opacity duration-200 hover:opacity-100')}
                    opacity={zone.name === 'Main Pitch' ? 0.5 : 0.78}
                  />
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-white text-[4px] font-semibold"
                  >
                    {zone.name}
                  </text>
                </motion.g>
              ))}
            </svg>
          </div>

          <div className="space-y-3">
            <div className="rounded-[1.4rem] border border-border/70 bg-card/80 p-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Zone status</p>
              <div className="mt-3 space-y-3">
                {zones.map((zone) => (
                  <button
                    key={zone.name}
                    type="button"
                    onMouseEnter={() => setHoveredZone(zone)}
                    onFocus={() => setHoveredZone(zone)}
                    onClick={() => setSelectedZone(zone)}
                    className="flex w-full items-center justify-between rounded-2xl border border-border/70 bg-muted/40 px-3 py-3 text-left transition hover:border-primary/20 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{zone.name}</p>
                      <p className="text-xs text-muted-foreground">{zone.note}</p>
                    </div>
                    <Badge variant={statusTone[zone.status]}>{zone.crowdPercent}%</Badge>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Dialog open={Boolean(selectedZone)} onOpenChange={(open) => !open && setSelectedZone(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedZone?.name}</DialogTitle>
              <DialogDescription>{selectedZone ? `${selectedZone.crowdPercent}% crowd load, status ${selectedZone.status.toUpperCase()}.` : null}</DialogDescription>
            </DialogHeader>
            {loading ? (
              <div className="space-y-3">
                <LoadingSkeleton className="h-8 w-48" />
                <LoadingSkeleton className="h-24 w-full" />
                <LoadingSkeleton className="h-20 w-full" />
              </div>
            ) : error ? (
              <div className="rounded-[1.3rem] border border-destructive/20 bg-card/80 p-4 text-sm text-foreground/80">
                {error}
              </div>
            ) : insight ? (
              <div className="space-y-3 rounded-[1.3rem] border border-border/70 bg-card/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Crowd percentage</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={insight.source === 'fallback' ? 'warning' : 'success'} className="px-2 py-0.5 text-[10px] tracking-[0.12em]">
                      {insight.source === 'fallback' ? 'Demo Mode • Simulated AI Recommendation' : 'Live Gemini AI'}
                    </Badge>
                    <Badge variant={statusTone[selectedZone?.status ?? 'green']}>{selectedZone?.crowdPercent}%</Badge>
                  </div>
                </div>
                <p className="text-sm leading-6 text-foreground/80">{insight.currentSituation}</p>
                <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Possible risks</p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-foreground/80">
                    {insight.possibleRisks.map((risk) => (
                      <li key={risk} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#FF9F43]" />{risk}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Recommended actions</p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-foreground/80">
                    {insight.recommendedActions.map((action) => (
                      <li key={action} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#28C76F]" />{action}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">{insight.reasoning}</p>
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
