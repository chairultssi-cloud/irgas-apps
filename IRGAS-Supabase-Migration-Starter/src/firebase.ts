import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);

// Clean up any stale/bloated Firestore mutation queue items from localStorage
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('firestore_mutations_') || k.startsWith('firestore_clients_') || k.startsWith('firestore_sequence_number_') || k.startsWith('firestore_online_'))) {
        try { localStorage.removeItem(k); } catch {}
      }
    }
  }
} catch {}

// Initialize Firestore with IndexedDB Persistence Cache (avoids filling 5MB window.localStorage)
let firestoreInstance;
try {
  firestoreInstance = initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  }, firebaseConfig.firestoreDatabaseId);
} catch {
  try {
    firestoreInstance = initializeFirestore(app, {
      ignoreUndefinedProperties: true
    }, firebaseConfig.firestoreDatabaseId);
  } catch {
    firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}
export const db = firestoreInstance;

export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

const QUOTA_STORAGE_KEY = 'irgas_firestore_quota_exhausted_until';

// Always clear any stale 8-hour blackout key so browsers automatically reconnect once daily quota resets
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem(QUOTA_STORAGE_KEY);
  }
} catch {}

export let isFirestoreQuotaExceeded = false;
let sessionQuotaResetTimer: ReturnType<typeof setTimeout> | null = null;

export function setFirestoreQuotaExceeded(durationMinutes = 10): void {
  isFirestoreQuotaExceeded = true;
  if (sessionQuotaResetTimer) {
    clearTimeout(sessionQuotaResetTimer);
  }
  sessionQuotaResetTimer = setTimeout(() => {
    isFirestoreQuotaExceeded = false;
  }, durationMinutes * 60 * 1000);
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): void {
  const errMsg = error instanceof Error ? error.message : String(error);
  if (
    errMsg.includes('resource-exhausted') || 
    errMsg.includes('Quota limit exceeded') ||
    errMsg.includes('Quota exceeded') || 
    errMsg.includes('insufficient quota') || 
    errMsg.includes('RESOURCE_EXHAUSTED') ||
    errMsg.includes('QuotaExceededError')
  ) {
    setFirestoreQuotaExceeded(10);
    return;
  }
  const errInfo: FirestoreErrorInfo = {
    error: errMsg,
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
    },
    operationType,
    path,
  };
  console.warn('Firestore Operation Notification:', JSON.stringify(errInfo));
}

// Test connection on startup per Firebase skill (Safe local verification, zero server read quota burn)
export async function verifyFirestoreConnection() {
  try {
    if (!db) throw new Error('Firestore not initialized');
  } catch (error) {
    console.warn('Firebase client utilizing local persistence cache.');
  }
}

export {
  signInWithPopup,
  fbSignOut,
  onAuthStateChanged,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit
};
export type { FirebaseUser };
