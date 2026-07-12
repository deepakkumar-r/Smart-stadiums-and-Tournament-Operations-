'use client';

import { MessageSquareText } from 'lucide-react';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AIRecommendationCard } from '@/components/ui/ai-recommendation-card';
import { StatisticCard } from '@/components/ui/statistic-card';
import { ChartContainer } from '@/components/ui/chart-container';
import { SectionHeader } from '@/components/ui/section-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CrowdTrendChart } from '@/components/dashboard/crowd-trend-chart';
import { StadiumMap } from '@/components/dashboard/stadium-map';
import { AppShell } from '@/components/dashboard/app-shell';

type DashboardShellProps = {
  dashboard: DashboardSnapshot;
};

export function DashboardShell({ dashboard }: DashboardShellProps) {
  return (
    <AppShell dashboard={dashboard}>
      <section className="page-grid glass-panel rounded-[2rem] p-5 lg:p-7">
        <div className="flex flex-col gap-4 border-b border-border/70 pb-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-primary">Dashboard</p>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground lg:text-5xl">Stadium Operations Command Center</h1>
            <p className="max-w-4xl text-sm leading-6 text-muted-foreground lg:text-base">
              A premium command-room view for monitoring crowd pressure, coordinating staff, and acting on AI-ready operational guidance.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Transport stable</Badge>
            <Badge variant="warning">North Gate watch</Badge>
            <Badge variant="outline">Weather: clear skies</Badge>
          </div>
        </div>

        <div className="mt-6">
          <AIRecommendationCard dashboard={dashboard} />
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {dashboard.statistics.map((item) => (
          <StatisticCard key={item.label} label={item.label} value={item.value} suffix={item.suffix} status={item.status} delta={item.delta} icon={item.icon} variant={item.variant} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.92fr]">
        <StadiumMap zones={dashboard.stadiumZones} dashboard={dashboard} />

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-5 p-6">
              <SectionHeader eyebrow="Weather Summary" title="Venue weather conditions" description="Current conditions that affect crowd movement and staff endurance." />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Condition</p><p className="mt-2 text-sm text-foreground/90">{dashboard.weather.condition}</p></div>
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Temperature</p><p className="mt-2 text-sm text-foreground/90">{dashboard.weather.temperature}</p></div>
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Humidity</p><p className="mt-2 text-sm text-foreground/90">{dashboard.weather.humidity}</p></div>
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Wind</p><p className="mt-2 text-sm text-foreground/90">{dashboard.weather.wind}</p></div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{dashboard.weather.advisory}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-6">
              <SectionHeader eyebrow="Recent Incidents" title="Control room incident feed" description="Latest stadium incidents, current status, and operational severity." />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Incident</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboard.incidents.map((incident) => (
                    <TableRow key={incident.time + incident.title}>
                      <TableCell>{incident.time}</TableCell>
                      <TableCell className="font-medium text-white">{incident.title}</TableCell>
                      <TableCell>
                        <Badge variant={incident.severity === 'High' ? 'danger' : incident.severity === 'Medium' ? 'warning' : 'success'}>{incident.severity}</Badge>
                      </TableCell>
                      <TableCell>{incident.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-6">
              <SectionHeader eyebrow="Volunteer Status" title="Operations staffing overview" description="Command team coverage across the active control window." />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">On duty</p><p className="mt-2 font-stat text-3xl text-foreground">{dashboard.volunteers.onDuty}</p></div>
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Deployed</p><p className="mt-2 font-stat text-3xl text-foreground">{dashboard.volunteers.deployed}</p></div>
                <div className="rounded-2xl border border-border/70 bg-card/80 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Standby</p><p className="mt-2 font-stat text-3xl text-foreground">{dashboard.volunteers.standby}</p></div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">Next shift change: {dashboard.volunteers.nextShift}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <ChartContainer
          eyebrow="Operational Insights"
          title="Crowd Density Chart"
          description="Projected crowd pressure and throughput trend across the current match window."
          legend={
            <>
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#00AEEF]" /> Crowd index</span>
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#28C76F]" /> Throughput</span>
            </>
          }
        >
          <CrowdTrendChart data={dashboard.trends} />
        </ChartContainer>

        <Card>
          <CardContent className="space-y-5 p-6">
            <SectionHeader eyebrow="Command Notes" title="Operational briefing" description="Key actions and staffing posture for the next control interval." />
            <div className="space-y-3 rounded-[1.4rem] border border-border/70 bg-card/80 p-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Focus area</p>
              <p className="text-sm leading-6 text-foreground/80">Prioritize North Gate, keep East Concourse directional, and preserve transport cadence without overcommitting marshals.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/70 bg-muted/40 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Visitor forecast</p><p className="mt-2 text-sm text-foreground/80">Inbound pressure rising</p></div>
              <div className="rounded-2xl border border-border/70 bg-muted/40 p-4"><p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Transport status</p><p className="mt-2 text-sm text-foreground/80">Holding steady</p></div>
            </div>
            <div className="rounded-[1.4rem] border border-border/70 bg-card/80 p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-muted-foreground">
                <MessageSquareText className="h-4 w-4 text-[#28C76F]" /> AI guidance
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground/80">Live Gemini analysis updates the hero recommendation and zone drill-downs from the current stadium snapshot.</p>
            </div>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
