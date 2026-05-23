import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getWorkspaceToken, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

interface Client {
  id: string; // SQLite row ID or Klaviyo public account ID
  klaviyo_account_id: string;
  company_name: string;
  encrypted_api_key?: string;
  [key: string]: any;
}

interface AppContextType {
  user: any | null;
  setUser: React.Dispatch<React.SetStateAction<any | null>>;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  authLoading: boolean;
  selectedClientId: string;
  setSelectedClientId: (id: string) => void;
  workspaceToken: string | null;
  setWorkspaceToken: (token: string | null) => void;
  agentResults: Record<string, any>;
  setAgentResults: React.Dispatch<React.SetStateAction<Record<string, any>>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [workspaceToken, setWorkspaceTokenState] = useState<string | null>(() => {
    return localStorage.getItem("workspace_token") || getWorkspaceToken();
  });
  const [agentResults, setAgentResults] = useState<Record<string, any>>({});

  const setWorkspaceToken = useCallback((token: string | null) => {
    setWorkspaceTokenState(token);
    if (token) {
      localStorage.setItem("workspace_token", token);
    } else {
      localStorage.removeItem("workspace_token");
    }
  }, []);

  // 1. DUAL-MODE LOADER: Listen to live Google Auth state changes & restore Offline Mock Mode if specified
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const storedToken = localStorage.getItem("workspace_token");
      
      if (firebaseUser) {
        setUser(firebaseUser);
        setAuthLoading(false);
      } else if (storedToken && (storedToken.startsWith("mock-") || storedToken.includes("mock"))) {
        // Restore Developer Offline Mock session if a mock token is explicitly in memory
        setUser({
          uid: "local-dev-luke",
          email: "munozluke1@gmail.com",
          displayName: "Luke (Mock)",
          getIdToken: async () => "mock-local-token"
        });
        setAuthLoading(false);
      } else {
        setUser(null);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);


  // 2. RETRIEVE CLIENTS DYNAMICALLY FROM LOCAL SQLITE BACKEND
  useEffect(() => {
    if (!user) return;

    let mounted = true;
    (async () => {
      try {
        const response = await fetch('/api/clients');
        const data = await response.json();
        if (response.ok && data.success) {
          const clientsData = data.clients || [];
          if (mounted) {
            setClients(clientsData);
            if (clientsData.length > 0 && (!selectedClientId || !clientsData.find((c: Client) => c.klaviyo_account_id === selectedClientId))) {
              setSelectedClientId(clientsData[0].klaviyo_account_id);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching clients from SQLite backend:", error);
      }
    })();

    return () => { mounted = false; };
  }, [user]);

  return (
    <AppContext.Provider value={{ user, setUser, clients, setClients, authLoading, selectedClientId, setSelectedClientId, workspaceToken, setWorkspaceToken, agentResults, setAgentResults }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const useKlaviyoApi = () => {
  const context = useAppContext();

  const fetchKlaviyo = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const client = context.clients.find(c => c.klaviyo_account_id === context.selectedClientId);
    if (!client) throw new Error("No Klaviyo account connected or selected.");

    const token = await context.user?.getIdToken();
    if (!token) throw new Error("User unauthorized.");

    const headers: any = {
      ...options.headers,
      'Content-Type': 'application/json',
      'x-firebase-token': token,
      'x-klaviyo-key': client.encrypted_api_key || '',
      'x-client-id': context.selectedClientId || ''
    };
    if (context.workspaceToken) headers['authorization'] = context.workspaceToken;

    const url = new URL(endpoint, window.location.origin);
    url.searchParams.set('clientId', context.selectedClientId);

    let response = await fetch(url.toString(), {
      ...options,
      headers
    });
    
    if (response.status === 429) {
      console.warn("Klaviyo rate limit hit, retrying in 2.5 seconds...");
      await new Promise(resolve => setTimeout(resolve, 2500));
      response = await fetch(url.toString(), { ...options, headers });
    }
    
    return response;
  }, [context.clients, context.selectedClientId, context.user, context.workspaceToken]);

  return { fetchKlaviyo };
};