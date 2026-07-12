import { mockDashboard } from '@/lib/mock-data';
import { readDashboardSnapshotFromFirestore } from '@/lib/firebase-admin';
import type { DashboardSnapshot } from '@/lib/dashboard-types';

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const firestoreSnapshot = await readDashboardSnapshotFromFirestore().catch(() => null);

  if (!firestoreSnapshot) {
    return mockDashboard;
  }

  return {
    hero: firestoreSnapshot.hero ?? mockDashboard.hero,
    statistics: firestoreSnapshot.statistics ?? mockDashboard.statistics,
    trends: firestoreSnapshot.trends ?? mockDashboard.trends,
    zones: firestoreSnapshot.zones ?? mockDashboard.zones,
    watchlist: firestoreSnapshot.watchlist ?? mockDashboard.watchlist,
    stadiumZones: firestoreSnapshot.stadiumZones ?? mockDashboard.stadiumZones,
    incidents: firestoreSnapshot.incidents ?? mockDashboard.incidents,
    volunteers: firestoreSnapshot.volunteers ?? mockDashboard.volunteers,
    weather: firestoreSnapshot.weather ?? mockDashboard.weather,
    aiContext: firestoreSnapshot.aiContext ?? mockDashboard.aiContext,
  };
}

