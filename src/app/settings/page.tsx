import { PageTransition } from '@/components/page-transition';
import { AppShell } from '@/components/dashboard/app-shell';
import { getDashboardSnapshot } from '@/lib/dashboard-data';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import { SettingsControlCenter } from '@/components/settings/settings-control-center';

export default async function SettingsPage() {
  const dashboard: DashboardSnapshot = await getDashboardSnapshot();

  return (
    <PageTransition>
      <AppShell dashboard={dashboard}>
        <section className="premium-shell rounded-[2rem] p-5 lg:p-7">
          <div className="flex flex-col gap-4 border-b border-border/70 pb-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-primary">Settings</p>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground lg:text-5xl">Operations Control Center</h1>
              <p className="max-w-4xl text-sm leading-6 text-muted-foreground lg:text-base">
                Tune the command center experience for the current event window, AI behavior, accessibility, and venue operations.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <SettingsControlCenter />
          </div>
        </section>
      </AppShell>
    </PageTransition>
  );
}
