import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { STORE_SLUG } from './config/store';
import type { FirebaseConfig } from './types';

const envConfig: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const STORAGE_KEY = `optistorekit_firebase_config_${STORE_SLUG}`;

export function getSavedFirebaseConfig(): FirebaseConfig | null {
  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseConfig>;
    if (parsed?.apiKey && parsed?.projectId) {
      return {
        apiKey: parsed.apiKey,
        authDomain: parsed.authDomain || '',
        projectId: parsed.projectId,
        storageBucket: parsed.storageBucket || '',
        messagingSenderId: parsed.messagingSenderId || '',
        appId: parsed.appId || '',
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function saveFirebaseConfig(config: FirebaseConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function clearSavedFirebaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

const activeConfig = getSavedFirebaseConfig();
export const isFirebaseConfigured: boolean = Boolean(activeConfig);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (activeConfig) {
  app = getApps().length ? getApps()[0] : initializeApp(activeConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
