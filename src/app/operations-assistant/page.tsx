import { PageTransition } from '@/components/page-transition';
import { AppShell } from '@/components/dashboard/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { OperationsAssistantChat } from '@/components/assistant/operations-assistant-chat';
import { getDashboardSnapshot } from '@/lib/dashboard-data';
import type { DashboardSnapshot } from '@/lib/dashboard-types';

export default async function OperationsAssistantPage() {
  const dashboard: DashboardSnapshot = await getDashboardSnapshot();

  return (
    <PageTransition>
      <AppShell dashboard={dashboard}>
        <section className="premium-shell rounded-[2rem] p-5 lg:p-7">
          <div className="flex flex-col gap-4 border-b border-border/70 pb-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-primary">AI Operations Assistant</p>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground lg:text-5xl">Stadium Command Assistant</h1>
              <p className="max-w-4xl text-sm leading-6 text-muted-foreground lg:text-base">
                Intelligent operational support for venue organizers during live FIFA World Cup matches. Ask about crowd flow, staffing, safety, transport, and response planning.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Live Gemini supported</Badge>
              <Badge variant="warning">Demo fallback enabled</Badge>
              <Badge variant="outline">Session history on</Badge>
            </div>
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_360px]">
            <Card className="border-border/70 bg-card/80 shadow-none">
              <CardContent className="space-y-4 p-5">
                <SectionHeader
                  eyebrow="Assistant Brief"
                  title="Operational response boundary"
                  description="The assistant answers only stadium operations questions and uses the current dashboard state with your prior chat context."
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                    <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Operational focus</p>
                    <p className="mt-2 text-sm leading-6 text-foreground/80">Crowd density, gate pressure, volunteer allocation, incident response, transport coordination.</p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                    <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Response format</p>
                    <p className="mt-2 text-sm leading-6 text-foreground/80">Operational Summary, Prediction, Reasoning, Recommended Actions, Priority Level, Confidence Score.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/80 shadow-none">
              <CardContent className="space-y-4 p-5">
                <SectionHeader
                  eyebrow="Current Snapshot"
                  title="Dashboard context"
                  description="The assistant is grounded in the latest stadium snapshot and fallback behavior already built into the Gemini service."
                />
                <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/40 p-4 text-sm leading-6 text-foreground/80">
                  <p>{dashboard.aiContext}</p>
                  <p>Latest crowd density: {dashboard.statistics.find((item) => item.label === 'Crowd Density')?.value ?? 0}%.</p>
                  <p>Active volunteers: {dashboard.volunteers.deployed}.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <OperationsAssistantChat dashboard={dashboard} />
      </AppShell>
    </PageTransition>
  );
}
