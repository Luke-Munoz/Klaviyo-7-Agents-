import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, setPersistence, inMemoryPersistence } from 'firebase/auth';

const defaultFirebaseConfig = {
  projectId: "gen-lang-client-0985837666",
  appId: "1:12881154590:web:f0ac215592dd820df5140f",
  apiKey: "AIzaSyCnx4h34COtzUgzaVoYF0WNTWAV3mg29Lw",
  authDomain: "gen-lang-client-0985837666.firebaseapp.com",
  storageBucket: "gen-lang-client-0985837666.firebasestorage.app",
  messagingSenderId: "12881154590",
};

// Load dynamic Firebase Configuration if defined in localStorage
let firebaseConfig: any = defaultFirebaseConfig;
const storedConfig = localStorage.getItem("custom_firebase_config");
if (storedConfig) {
  try {
    firebaseConfig = JSON.parse(storedConfig);
    console.log("Active: Loaded custom Bring-Your-Own-Firebase configuration.");
  } catch (e) {
    console.error("Fallback: Custom Firebase configuration is malformed JSON.", e);
  }
}

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Always make the user log in on reload of the app
setPersistence(auth, inMemoryPersistence).catch(console.error);

// Stub out Firestore database object as null since SQLite runs the core database
export const db: any = null;

export const loginWithGoogle = async (useMock = false) => {
  if (useMock) {
    console.log("Mock Sign In: Automatically resolving local developer credentials.");
    const mockToken = "mock-google-workspace-token-luke";
    localStorage.setItem("workspace_token", mockToken);
    return { 
      result: {
        user: {
          uid: "local-dev-luke",
          email: "munozluke1@gmail.com",
          displayName: "Luke",
          getIdToken: async () => "mock-local-developer-token"
        }
      }, 
      accessToken: mockToken 
    };
  }

  // Real Google Login Flow
  console.log("Real Sign In: Opening Google OAuth Popup.");
  const provider = new GoogleAuthProvider();
  // Request full Drive and Documents scope so the user doesn't have to deal with manual tokens
  provider.addScope('https://www.googleapis.com/auth/drive');
  provider.addScope('https://www.googleapis.com/auth/documents');
  provider.addScope('https://www.googleapis.com/auth/tasks');
  
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken || null;
    
    if (token) {
      localStorage.setItem('workspace_token', token);
    }
    
    return {
      result,
      accessToken: token
    };
  } catch (error) {
    console.error("Real Sign In failed:", error);
    throw error;
  }
};

export const getWorkspaceToken = () => {
  const stored = localStorage.getItem("workspace_token");
  if (stored) return stored;
  
  // Return null by default so that the user is not automatically assumed mock-signed-in on startup
  return null;
};

export const logout = async () => {
  console.log("Sign Out: Disconnecting session.");
  localStorage.removeItem("workspace_token");
  try {
    await signOut(auth);
  } catch (e) {
    console.error("Firebase SignOut error:", e);
  }
  return Promise.resolve();
};
