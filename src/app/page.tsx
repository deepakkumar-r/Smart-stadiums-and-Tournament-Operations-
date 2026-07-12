import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { PageTransition } from '@/components/page-transition';
import { getDashboardSnapshot } from '@/lib/dashboard-data';
import type { DashboardSnapshot } from '@/lib/dashboard-types';

export default async function Home() {
  const dashboard: DashboardSnapshot = await getDashboardSnapshot();

  return (
    <PageTransition>
      <DashboardShell dashboard={dashboard} />
    </PageTransition>
  );
}
