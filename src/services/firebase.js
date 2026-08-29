import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD8L-zLO5yvQ_YtUrSfBXXK5m6WlTsvN60",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "nicaspot-1d966.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "nicaspot-1d966",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "nicaspot-1d966.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "267253017529",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:267253017529:web:85a7a738fb5ea595f76468"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Intentar autenticación anónima silenciosa en caso de que esté habilitada en Firebase Console
signInAnonymously(auth).catch(() => {});

export { app, auth, db, storage };

