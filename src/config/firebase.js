import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

const env = import.meta.env || {};

const rawApiKey = (env.VITE_FIREBASE_API_KEY || '').trim();
export const isFirebaseConfigured = Boolean(
  rawApiKey && rawApiKey !== 'YOUR_FIREBASE_API_KEY' && rawApiKey !== 'MY_FIREBASE_API_KEY'
);

export const firebaseConfig = {
  apiKey: rawApiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'civicpulse-ai-eddd6.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'civicpulse-ai-eddd6',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'civicpulse-ai-eddd6.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '376040151160',
  appId: env.VITE_FIREBASE_APP_ID || '1:376040151160:web:bf6a2e187d21e65af1f58d',
};

const databaseId = (env.VITE_FIREBASE_DATABASE_ID || '(default)').trim();

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db =
    databaseId && databaseId !== '(default)'
      ? getFirestore(app, databaseId)
      : getFirestore(app);
}

export { app, auth, db };

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const currentUser = auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path: path ?? null,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  testConnection();
}
