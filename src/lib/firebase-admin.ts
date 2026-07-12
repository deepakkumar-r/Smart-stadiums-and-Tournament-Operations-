import { cert, getApps, initializeApp, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function getAdminApp(): App | null {
  if (!process.env.FIREBASE_PROJECT_ID) {
    return null;
  }

  if (getApps().length > 0) {
    return getApps()[0] ?? null;
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) {
    return null;
  }

  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail,
      privateKey,
    }),
  });
}

export async function readDashboardSnapshotFromFirestore() {
  const app = getAdminApp();

  if (!app) {
    return null;
  }

  const firestore = getFirestore(app);
  const snapshot = await firestore.doc('dashboard/current').get();

  if (!snapshot.exists) {
    return null;
  }

  return snapshot.data() ?? null;
}
