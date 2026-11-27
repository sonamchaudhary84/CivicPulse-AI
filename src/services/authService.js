import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../config/firebase';

function ensureFirebaseReady() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Firebase is not configured. Set VITE_FIREBASE_API_KEY in environment variables for project civicpulse-ai-eddd6.'
    );
  }
}

function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return new Error('An account with this email address already exists.');
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.');
    case 'auth/weak-password':
      return new Error('Password is too weak. Use at least 6 characters.');
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return new Error('Invalid email or password.');
    case 'auth/too-many-requests':
      return new Error('Too many failed sign-in attempts. Please wait a moment and try again.');
    case 'auth/user-disabled':
      return new Error('This account has been disabled by an administrator.');
    case 'auth/operation-not-allowed':
      return new Error(
        'Email/Password sign-in is not enabled in Firebase Authentication Console yet.'
      );
    case 'auth/network-request-failed':
      return new Error('Network error communicating with Firebase Authentication.');
    default:
      return error instanceof Error ? error : new Error('Authentication failed.');
  }
}

const pendingProfileOps = new Map();

export function formatAuthOrFirestoreError(error, fallback = 'Authentication failed.') {
  if (!error) return fallback;
  if (error?.message) {
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.error) return parsed.error;
    } catch {
      return error.message;
    }
  }
  return fallback;
}

export async function getUserProfile(uid, fallbackUser = null) {
  ensureFirebaseReady();

  if (pendingProfileOps.has(uid)) {
    return pendingProfileOps.get(uid);
  }

  const run = (async () => {
    const userPath = `users/${uid}`;
    let snap;
    try {
      snap = await getDoc(doc(db, 'users', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (snap.exists()) {
      const data = snap.data();
      return {
        id: data.uid || uid,
        uid: data.uid || uid,
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        role: data.role === 'admin' ? 'admin' : 'citizen',
        ward: data.ward || '',
      };
    }

    // Bootstrap missing citizen profile if the Auth user was created externally
    if (fallbackUser) {
      const rawName = String(
        fallbackUser.displayName?.trim() ||
          fallbackUser.email?.split('@')[0] ||
          'Citizen User'
      ).trim();
      const safeFullName = rawName.length >= 2 ? rawName.slice(0, 120) : 'Citizen User';
      const bootstrapPayload = {
        uid,
        fullName: safeFullName,
        email: fallbackUser.email || '',
        mobile: '0000000000',
        role: 'citizen',
        ward: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'users', uid), bootstrapPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, userPath);
      }
      return {
        id: uid,
        uid,
        fullName: bootstrapPayload.fullName,
        email: bootstrapPayload.email,
        mobile: bootstrapPayload.mobile,
        role: 'citizen',
        ward: '',
      };
    }

    return null;
  })();

  pendingProfileOps.set(uid, run);
  try {
    return await run;
  } finally {
    pendingProfileOps.delete(uid);
  }
}

export const authService = {
  async login({ email, password, rememberMe = true, expectedRole = null }) {
    ensureFirebaseReady();

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const profile = await getUserProfile(credential.user.uid, credential.user);

      if (expectedRole === 'admin' && profile?.role !== 'admin') {
        await signOut(auth);
        throw new Error(
          'Access denied: This account does not have Administrator privileges. Only authorized municipal staff with role "admin" can sign in to the Administrator Console.'
        );
      }

      return { user: profile };
    } catch (error) {
      throw mapFirebaseAuthError(error);
    }
  },

  async register({ fullName, email, mobile, password, ward = '' }) {
    ensureFirebaseReady();

    const cleanName = String(fullName || '').trim().slice(0, 120);
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMobile = String(mobile || '').trim().slice(0, 25);
    const cleanWard = String(ward || '').trim().slice(0, 120);

    let credential;
    try {
      credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    } catch (error) {
      throw mapFirebaseAuthError(error);
    }

    const uid = credential.user.uid;
    // Register the in-flight profile creation immediately so onAuthStateChanged awaits this
    // authoritative citizen profile instead of racing to write a fallback document.
    const profileWritePromise = (async () => {
      try {
        await updateProfile(credential.user, { displayName: cleanName });
      } catch {
        // Non-fatal if displayName update fails
      }

      // Public registration strictly assigns the citizen role.
      const profileDoc = {
        uid,
        fullName: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        role: 'citizen',
        ...(cleanWard ? { ward: cleanWard } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'users', uid), profileDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
      }

      return {
        id: uid,
        uid,
        fullName: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        role: 'citizen',
        ward: cleanWard,
      };
    })();

    pendingProfileOps.set(uid, profileWritePromise);
    try {
      const profile = await profileWritePromise;
      return { user: profile };
    } finally {
      pendingProfileOps.delete(uid);
    }
  },

  async logout() {
    if (!auth) return;
    await signOut(auth);
  },

  subscribeToAuth(callback) {
    if (!isFirebaseConfigured || !auth) {
      callback(null);
      return () => {};
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      try {
        const profile = await getUserProfile(firebaseUser.uid, firebaseUser);
        callback(profile);
      } catch (err) {
        console.error('Failed to resolve user profile:', err);
        callback({
          id: firebaseUser.uid,
          uid: firebaseUser.uid,
          fullName: firebaseUser.displayName || firebaseUser.email || 'Citizen User',
          email: firebaseUser.email || '',
          mobile: '',
          role: 'citizen',
          ward: '',
        });
      }
    });
  },
};
