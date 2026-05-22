// Commented out to achieve full dev isolation and eliminate Firebase login popups
/*
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, setPersistence, inMemoryPersistence } from 'firebase/auth';

const firebaseConfig = {
  projectId: "gen-lang-client-0985837666",
  appId: "1:12881154590:web:f0ac215592dd820df5140f",
  apiKey: "AIzaSyCnx4h34COtzUgzaVoYF0WNTWAV3mg29Lw",
  authDomain: "gen-lang-client-0985837666.firebaseapp.com",
  storageBucket: "gen-lang-client-0985837666.firebasestorage.app",
  messagingSenderId: "12881154590",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, 'ai-studio-46595b76-1166-4c92-9954-3f539e11b5fb');
export const auth = getAuth(app);

// Always make the user log in on reload of the app
setPersistence(auth, inMemoryPersistence).catch(console.error);
*/

// Stub out Firestore database object as null
export const db: any = null;
export const auth: any = null;

// Mock login and workspace tokens
let cachedAccessToken: string | null = "mock-google-workspace-token-luke";

export const loginWithGoogle = async () => {
  console.log("Mock Sign In: Automatically resolving local developer credentials.");
  return { 
    result: {
      user: {
        uid: "local-dev-luke",
        email: "munozluke1@gmail.com",
        displayName: "Luke",
        getIdToken: async () => "mock-local-developer-token"
      }
    }, 
    accessToken: cachedAccessToken 
  };
};

export const getWorkspaceToken = () => cachedAccessToken;

export const logout = async () => {
  console.log("Mock Sign Out: Disconnecting developer session.");
  return Promise.resolve();
};
