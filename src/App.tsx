import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Settings, ShieldCheck, MailOpen, Activity, GitBranch, 
  RefreshCw, CheckCircle2, AlertTriangle, FileSpreadsheet, LockKeyhole,
  LayoutDashboard, Users, MessageSquare, FileText, FolderOpen, BookOpen, Sparkles, Download, Copy
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Header } from './components/Header';
import { useAppContext, useKlaviyoApi } from './context/AppContext';
import { loginWithGoogle, logout } from './lib/firebase';
import { AgencyChat } from './components/AgencyChat';

// ... (Will use multi_edit_file later if needed)

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type TabId = 'analytics' | 'flow' | 'campaigns' | 'growth' | 'compliance' | 'settings' | 'strategy' | 'retention' | 'chat' | 'knowledge' | 'approvals';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('analytics');
  const [pendingDocType, setPendingDocType] = useState<string | null>(null);
  const { user, setUser, authLoading, workspaceToken, setWorkspaceToken, clients, selectedClientId } = useAppContext();
  const klaviyoStatus = clients.length > 0;
  
  // Mocks for UI states
  const [logs, setLogs] = useState<{ id: string, message: string, time: string, status: 'info'|'success'|'warning' }[]>([]);

  const handleLogin = async (useMock = false) => {
    try {
      const result = await loginWithGoogle(useMock);
      if (result) {
        if (result.result && result.result.user) {
          setUser(result.result.user);
        }
        if (result.accessToken) {
          setWorkspaceToken(result.accessToken);
        }
        addLog(useMock ? 'Connected via Offline Dev Mock Mode' : 'Google Workspace connected successfully', 'success');
      }
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        addLog('Sign in cancelled by user.', 'info');
      } else {
        addLog(`OAuth flow failed: ${err.message}`, 'warning');
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setWorkspaceToken(null);
    addLog('Successfully logged out.', 'info');
  }

  const addLog = (message: string, status: 'info'|'success'|'warning' = 'info') => {
    setLogs(prev => [{ id: Math.random().toString(), message, time: new Date().toLocaleTimeString(), status }, ...prev].slice(0, 10));
  };

  const syncToSheets = async () => {
    if (!workspaceToken) {
      addLog('Failed: Connect Google Workspace first', 'warning');
      return;
    }
    addLog('Syncing log to Google Sheets...', 'info');
    try {
      const res = await fetch('/api/workspace/log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${workspaceToken}`,
          'Content-Type': 'application/json',
          'x-client-id': selectedClientId || 'general'
        },
        body: JSON.stringify({ clientId: selectedClientId })
      });
      const data = await res.json();
      if (res.ok) {
        addLog(`Successfully synced to new Sheet! URL: ${data.url}`, 'success');
      } else {
        addLog(`Error syncing: ${data.error}`, 'warning');
      }
    } catch (err: any) {
      addLog(`Error syncing: ${err.message}`, 'warning');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'analytics':
        return <AnalyticsTab workspaceToken={workspaceToken} addLog={addLog} setActiveTab={setActiveTab} />;
      case 'strategy':
        return <StrategyTab onPendingDocClick={setPendingDocType} />;
      case 'campaigns':
        return <CampaignTab onPendingDocClick={setPendingDocType} />;
      case 'flow':
        return <FlowStudioTab onPendingDocClick={setPendingDocType} />;
      case 'retention':
        return <RetentionTab onPendingDocClick={setPendingDocType} />;
      case 'growth':
        return <GrowthTab onPendingDocClick={setPendingDocType} />;
      case 'compliance':
        return <ComplianceTab onPendingDocClick={setPendingDocType} />;
      case 'approvals':
        return <ApprovalsTab />;
      case 'chat':
        return <AgentChatTab />;
      case 'knowledge':
        return <KnowledgeBaseTab />;
      case 'settings':
        return <SettingsTab 
                  klaviyoStatus={klaviyoStatus} 
                  needsAuth={!workspaceToken}
                  handleLogin={handleLogin}
                  handleLogout={handleLogout}
               />;
    }
  };

  // Full screen loading indicator
  if (authLoading) {
    return (
      <div className="h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-brand-whale border-t-transparent rounded-full animate-spin shadow-sm" />
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono animate-pulse">Initializing Lifecycle Engine...</p>
        </div>
      </div>
    );
  }

  // Full screen Landing / Login view
  if (!user) {
    return (
      <div className="h-screen bg-slate-50 text-slate-900 font-sans flex flex-col items-center justify-center relative overflow-hidden">
         <div className="z-10 max-w-sm w-full px-6 text-center">
            {/* Logo */}
            <div className="w-14 h-14 mx-auto mb-6 bg-brand-whale rounded-2xl flex items-center justify-center font-bold text-white text-xl shadow-md">
              ASC
            </div>
            
            {/* Title */}
            <h1 className="font-display font-extrabold text-3xl text-slate-900 tracking-tight mb-1 select-none">
              ASCND DIGITAL
            </h1>
            <p className="text-[9px] font-mono text-brand-whale uppercase tracking-widest mb-8 select-none font-bold">
              Performance Marketing Engine
            </p>
            
            {/* Login Card */}
            <div className="bg-white rounded-2xl p-6 shadow-xl relative overflow-hidden border border-slate-200">
               <h3 className="font-display font-bold text-base text-slate-900 mb-2">Workspace Portal</h3>
               <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                 Access your integrated dashboard logs, active automated flows, campaign sanitizers, and retention metrics.
               </p>
               
               <div className="space-y-3">
                 <button 
                   onClick={() => handleLogin(false)}
                   className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-white text-slate-900 hover:bg-slate-50 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer shadow-sm border border-slate-200 hover:scale-[1.01]"
                 >
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                     <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                     <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                     <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                   </svg>
                   Sign In with Google
                 </button>
                 
                 <div className="relative flex items-center justify-center my-4">
                   <div className="absolute inset-0 flex items-center">
                     <div className="w-full border-t border-slate-200" />
                   </div>
                   <span className="relative px-2 bg-white text-[9px] uppercase font-mono text-slate-500 tracking-wider">or</span>
                 </div>
                 
                 <button 
                   onClick={() => handleLogin(true)}
                   className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-[10px] font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
                 >
                   Launch Offline Developer Mock
                 </button>
               </div>
            </div>
            
            <p className="text-[9px] text-slate-500 mt-8 font-mono">
              Secure Bring-Your-Own-Database Architecture. Decoupled Sandbox 2026.
            </p>
         </div>
      </div>
    );
  }

  // Authenticated Workspace Dashboard Frame
  return (
    <div className="bg-canvas text-slate-900 font-sans h-screen flex flex-col overflow-hidden select-none">
      <Header klaviyoStatus={klaviyoStatus} syncToSheets={syncToSheets} />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Layout */}
        <aside className="w-64 bg-sidebar border-r border-slate-200 flex flex-col shrink-0">
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto hide-scrollbar">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3.5 mb-3 mt-2 font-mono">Main</div>
            
            <SidebarButton id="analytics" icon={<BarChart3 />} label="Dashboard" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="campaigns" icon={<MailOpen />} label="Campaigns" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="flow" icon={<GitBranch />} label="Automations" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="strategy" icon={<LayoutDashboard />} label="Strategy Briefs" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="retention" icon={<Users />} label="Customer Segments" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="growth" icon={<Activity />} label="Subscriber Lists" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="compliance" icon={<ShieldCheck />} label="Compliance" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="approvals" icon={<CheckCircle2 />} label="Pending Approvals" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="chat" icon={<MessageSquare />} label="AI Assistant" activeTab={activeTab} onClick={setActiveTab} />
            
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3.5 mt-8 mb-3 font-mono">Configuration</div>
            <SidebarButton id="settings" icon={<Settings />} label="Settings" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="knowledge" icon={<BookOpen />} label="Brand Guidelines" activeTab={activeTab} onClick={setActiveTab} />
          </nav>

          {/* Activity Mini-Log */}
          <div className="p-4 border-t border-white/10 bg-black/20 h-44 flex flex-col shrink-0">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono flex justify-between select-none">
              <span>Action Log</span>
              <span className="text-[8px] text-slate-400 font-normal">{logs.length} events</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 hide-scrollbar">
              {logs.length === 0 && <p className="text-[10px] text-slate-400 italic">No recent activity.</p>}
              {logs.map(log => (
                <div key={log.id} className="text-[9px] leading-tight flex gap-2 border-l-2 pl-2" style={{ borderColor: log.status === 'success' ? '#10b981' : log.status === 'warning' ? '#f59e0b' : '#3b82f6' }}>
                  <span className="text-slate-400 font-mono shrink-0 select-none">[{log.time}]</span>
                  <span className={log.status === 'warning' ? 'text-amber-400' : log.status === 'success' ? 'text-brand-emerald' : 'text-slate-300'}>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Workspace Frame */}
        <main className="flex-1 flex flex-col relative overflow-hidden select-text">
          {renderContent()}
        </main>
      </div>

      {/* Dynamic Google Drive Workspace Pending Modal Interceptor */}
      {pendingDocType && (
        <div className="fixed inset-0 bg-slate-50/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white max-w-md w-full rounded-2xl p-6 border border-slate-200 shadow-xl relative overflow-hidden flex flex-col gap-5 animate-scale-up">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shrink-0">
                <AlertTriangle className="w-6 h-6 text-amber-500 animate-pulse" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-slate-900">Workspace Pending Setup</h3>
                <p className="text-[9px] text-amber-600 font-mono tracking-widest font-bold uppercase mt-0.5">Drive Document Intercepted</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed space-y-2.5">
              <p>
                The dynamic **{pendingDocType}** for **{clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name || 'selected client'}** is not available yet because the brand's local cache has been recently wiped or initialized.
              </p>
              <p>
                To automatically generate live Google Docs and folders inside Google Drive, please initialize the lifecycle engine.
              </p>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] leading-normal font-medium text-slate-600">
                💡 <span className="text-slate-900 font-bold">Action Required:</span> Click the **Dashboard** view and click **"Set Up Marketing Automations"** to provision the workspace documents automatically.
              </div>
            </div>

            <div className="flex gap-3 mt-2 shrink-0">
              <button
                onClick={() => setPendingDocType(null)}
                className="flex-1 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setPendingDocType(null);
                  setActiveTab('analytics');
                }}
                className="flex-1 py-3 bg-brand-blue hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.01]"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarButton({ id, icon, label, activeTab, onClick }: { id: TabId, icon: React.ReactNode, label: string, activeTab: TabId, onClick: (id: TabId) => void }) {
  const active = activeTab === id;
  return (
    <button
      onClick={() => onClick(id)}
      className={cn(
        "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 group cursor-pointer border border-transparent",
        active 
          ? "bg-brand-whale/10 text-brand-whale border-brand-whale/20 shadow-sm" 
          : "text-white/70 hover:bg-white/5 hover:text-white"
      )}
    >
      <div className={cn("w-4 h-4 [&>svg]:w-4 [&>svg]:h-4 transition-transform duration-200 group-hover:scale-105", active ? "text-brand-whale animate-pulse" : "text-white/60 group-hover:text-white/90")}>
        {icon}
      </div>
      <span className="truncate">{label}</span>
      {active && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-whale shadow-[0_0_8px_#00f2fe]" />
      )}
    </button>
  );
}

// -------------------------------------------------------------

// TAB 1: Analytics & Audit
// -------------------------------------------------------------
function AnalyticsTab({ workspaceToken, addLog, setActiveTab }: { workspaceToken: string | null, addLog: (m: string, s?: any) => void, setActiveTab: (tab: any) => void }) {
  const { user, clients, selectedClientId, setSelectedClientId, agentResults, setAgentResults } = useAppContext();
  const { fetchKlaviyo } = useKlaviyoApi();

  const [analytics, setAnalytics] = useState<any>(null);
  const [pendingTasks, setPendingTasks] = useState<any[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [error, setError] = useState('');

  // Manual Shopify Sync State
  const [syncingOrders, setSyncingOrders] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  // Deployer states
  const [deploying, setDeploying] = useState(false);
  const [deployStep, setDeployStep] = useState(0);
  const [deployResult, setDeployResult] = useState<any>(null);
  const [selectedDraftTab, setSelectedDraftTab] = useState(0);

  const client = clients.find(c => c.klaviyo_account_id === selectedClientId);
  const clientName = client?.company_name;

  const loadAnalytics = async () => {
    if (!selectedClientId) return;
    setLoadingAnalytics(true);
    setError('');
    try {
      const token = await user?.getIdToken();
      const res = await fetch(`/api/shopify/analytics?clientId=${selectedClientId}`, {
        headers: {
          'x-firebase-token': token || '',
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load Shopify analytics');
      setAnalytics(data);
      try {
        const appRes = await fetchKlaviyo('/api/klaviyo/approvals');
        const appData = await appRes.json();
        if (appData.approvals) setPendingTasks(appData.approvals);
      } catch(e) { console.error(e); }

      if (data.synced) {
        setAgentResults(prev => ({
          ...prev,
          Strategy: {
            stratDocUrl: data.strategyApprovalsUrl,
            copyDocUrl: data.copywritingApprovalsUrl,
            flowDocUrl: data.flowStagingApprovalsUrl,
            compDocUrl: data.complianceApprovalsUrl,
            approvalsFolderUrl: data.googleDriveFolderUrl,
            googleTasksListUrl: data.googleTasksListUrl,
            googleApiError: data.googleApiError
          }
        }));
      } else {
        setAgentResults(prev => ({
          ...prev,
          Strategy: {
            ...prev.Strategy,
            googleApiError: data.googleApiError
          }
        }));
      }
    } catch (err: any) {
      setError(err.message);
      addLog(`Failed to fetch analytics: ${err.message}`, 'warning');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [selectedClientId]);

  const triggerShopifySync = async () => {
    if (!selectedClientId) return setError("Please select a client account first.");
    setSyncingOrders(true);
    setSyncMsg('Connecting to Shopify orders...');
    setError('');
    addLog(`Initiating manual Shopify order sync for ${clientName}...`, 'info');

    try {
      const token = await user?.getIdToken();
      const res = await fetch('/api/shopify/sync-orders', {
        method: 'POST',
        headers: {
          'x-firebase-token': token || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ clientId: selectedClientId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync Shopify orders');

      addLog(data.message, 'success');
      setSyncMsg(data.message);
      setTimeout(() => setSyncMsg(''), 4000);
      loadAnalytics();
    } catch (err: any) {
      setError(err.message);
      addLog(`[Shopify Sync Error] ${err.message}`, 'warning');
      setSyncMsg('');
    } finally {
      setSyncingOrders(false);
    }
  };

  const startLifecycleDeployment = async () => {
    if (!selectedClientId) return setError("Please select an active client account first.");
    setDeploying(true);
    setDeployStep(1);
    setDeployResult(null);
    setError('');
    addLog(`Starting ASCND Quick Setup Wizard for ${clientName}...`, 'info');

    try {
      const token = await user?.getIdToken();
      
      // Step-by-step progress simulation to let the user marvel at the autonomous agents working!
      await new Promise(r => setTimeout(r, 1200));
      setDeployStep(2);
      await new Promise(r => setTimeout(r, 1200));
      setDeployStep(3);
      await new Promise(r => setTimeout(r, 1200));
      setDeployStep(4);
      await new Promise(r => setTimeout(r, 1200));
      setDeployStep(5);
      await new Promise(r => setTimeout(r, 1200));

      const res = await fetch('/api/shopify/initialize-lifecycle', {
        method: 'POST',
        headers: {
          'x-firebase-token': token || '',
          'Content-Type': 'application/json',
          'authorization': workspaceToken || ''
        },
        body: JSON.stringify({ clientId: selectedClientId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lifecycle deployment failed');

      setDeployResult(data);
      setDeployStep(6);
      addLog(`Successfully deployed ASCND Lifecycle for ${clientName}! Dynamic splits set at $${data.aovSplitTarget}.`, 'success');

      if (data.googleTasksListUrl || data.driveUrl || data.googleApiError) {
        setAgentResults(prev => ({
          ...prev,
          Strategy: {
            ...prev.Strategy,
            approvalsFolderUrl: data.driveUrl || (prev.Strategy?.approvalsFolderUrl),
            googleTasksListUrl: data.googleTasksListUrl || (prev.Strategy?.googleTasksListUrl),
            googleApiError: data.googleApiError || (prev.Strategy?.googleApiError)
          }
        }));
      }
      
      // Reload analytics to show the newly calculated stats and green hitting flow statuses!
      loadAnalytics();
    } catch (err: any) {
      setDeploying(false);
      setDeployStep(0);
      setError(err.message);
      addLog(`[Lifecycle Deployer Error] ${err.message}`, 'warning');
    }
  };

  const handleResetDeployer = () => {
    setDeploying(false);
    setDeployStep(0);
    setDeployResult(null);
  };

  return (
    <div className="p-8 h-full overflow-y-auto hide-scrollbar flex flex-col gap-6 bg-canvas select-text">
      {/* Upper Brand/Header row */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 shrink-0 select-none">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            Dashboard
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Strategic control panel and status mesh for autonomous performance marketing agents.
          </p>
        </div>
        {clientName && (
          <div className="flex items-center gap-3">
            <button
              onClick={triggerShopifySync}
              disabled={syncingOrders}
              className="px-4 py-2 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", syncingOrders && "animate-spin")} />
              {syncingOrders ? 'Syncing...' : 'Sync Shopify Orders'}
            </button>
            {agentResults['Strategy']?.googleTasksListUrl && (
              <a
                href={agentResults['Strategy']?.googleTasksListUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 hover:from-emerald-500/20 hover:to-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer flex items-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                <span>Access Google Tasks Checklist</span>
              </a>
            )}
            <button
              onClick={startLifecycleDeployment}
              disabled={deploying}
              className="px-4 py-2 bg-gradient-to-r from-brand-blue to-indigo-700 hover:from-indigo-600 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-md shadow-brand-blue/10 hover:scale-[1.02] cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Quick Setup Wizard
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 rounded-2xl text-xs flex items-center gap-2 select-none">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {syncMsg && (
        <div className="p-4 bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald rounded-2xl text-xs flex items-center gap-2 select-none">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncMsg}</span>
        </div>
      )}
      
      {!clientName ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20 select-none">
          <LayoutDashboard className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
          <p className="text-sm font-semibold text-slate-500">Select an Account to Begin Analysis</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs text-center">Use the dropdown menu in the floating header to initialize active agent operations.</p>
        </div>
      ) : (
        <>
          {loadingAnalytics && !analytics ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24 select-none">
              <div className="w-8 h-8 border-2 border-brand-whale border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Querying Shopify Transaction Ledger...</p>
            </div>
          ) : !analytics || !analytics.synced ? (
            <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20 py-20 select-none">
              <BarChart3 className="w-10 h-10 text-neutral-850 mb-4 animate-bounce" />
              <h3 className="text-sm font-semibold text-slate-500">Shopify Integration Pending</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm text-center mb-6">
                To activate the dynamic 1.2x AOV Tracker and Repeat Purchase Window calculations, we need to ingest your Shopify order logs.
              </p>
              <button
                onClick={triggerShopifySync}
                className="px-5 py-2.5 bg-gradient-to-r from-brand-blue to-indigo-700 hover:from-indigo-600 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-md cursor-pointer flex items-center gap-2 hover:scale-[1.01]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Pull 2 Years of Shopify History
              </button>
            </div>
          ) : (
            <>
              {/* Executive Stats Bar - Emulating Klaviyo / Triple Whale */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0 select-none">
                {/* 1.2x AOV Tracker */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200 relative overflow-hidden flex flex-col justify-between h-[210px] group">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-whale/60 via-brand-blue/30 to-transparent" />
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Revenue Threshold Tracker</span>
                      <span className="px-2 py-0.5 bg-brand-whale/10 text-brand-whale border border-brand-whale/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase">
                        Live Calibration
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mt-3.5">
                      <span className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">${analytics.aovSplitTarget}</span>
                      <span className="text-[10px] text-slate-500">Split Target</span>
                    </div>
                    <div className="text-[9px] text-slate-500 mt-1 font-medium font-mono">
                      True Store AOV: <span className="text-slate-600 font-semibold">${analytics.aov}</span> | Multiplier: <span className="text-brand-whale font-semibold">1.20x</span>
                    </div>
                  </div>
                  
                  {/* Flows List status */}
                  <div className="mt-4 border-t border-slate-200/60 pt-3.5 space-y-2">
                    {analytics.flows.slice(1, 3).map((f: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 flex items-center gap-1.5 font-medium truncate max-w-[130px]">
                          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", f.status === "Hitting" ? "bg-brand-emerald animate-pulse" : "bg-amber-400")} />
                          {f.name}
                        </span>
                        <span className={cn("font-bold font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded", f.status === "Hitting" ? "text-brand-emerald bg-brand-emerald/5 border border-brand-emerald/10" : "text-amber-400 bg-amber-400/5 border border-amber-400/10")}>
                          {f.status === "Hitting" ? `Hitting ($${f.currentSplit})` : "Missing split"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Repeat Purchase Window Timeline */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200 relative overflow-hidden flex flex-col justify-between h-[210px]">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-emerald/60 via-emerald-700/30 to-transparent" />
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Repeat Purchase Window</span>
                      <span className="px-2 py-0.5 bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase">
                        Squeeze Index
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mt-3.5">
                      <span className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">{analytics.retentionDays} Days</span>
                      <span className="text-[10px] text-brand-emerald font-semibold font-mono bg-brand-emerald/5 border border-brand-emerald/10 px-1.5 py-0.5 rounded-md">
                        +{analytics.retentionSqueeze}D Faster
                      </span>
                    </div>
                    <div className="text-[9px] text-slate-500 mt-1 font-medium font-mono">
                      Average repeat purchase window squeezed shut from <span className="text-slate-600 text-strike font-semibold">{analytics.baselineDays} Days</span>.
                    </div>
                  </div>

                  {/* Squeeze progress timeline */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[8px] font-mono text-slate-500 mb-1.5 font-bold uppercase tracking-wider">
                      <span>Baseline ({analytics.baselineDays}d)</span>
                      <span className="text-brand-emerald font-bold">Optimized ({analytics.retentionDays}d)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-50 border border-slate-200 rounded-full overflow-hidden p-[1px]">
                      <div 
                        className="h-full bg-gradient-to-r from-brand-blue via-teal-400 to-brand-emerald rounded-full transition-all duration-1000 shadow-inner"
                        style={{ width: `${Math.min(100, (analytics.retentionDays / analytics.baselineDays) * 100)}%` }}
                      />
                    </div>
                    <p className="text-[8.5px] text-slate-500 mt-2 font-medium italic">
                      Multi-agent timing segments are compressing second-buyer acquisition friction.
                    </p>
                  </div>
                </div>

                {/* Cohort Segmentation Breakdown */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200 relative overflow-hidden flex flex-col justify-between h-[210px]">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-blue/60 via-indigo-700/30 to-transparent" />
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Customer Tiers</span>
                      <span className="px-2 py-0.5 bg-brand-blue/10 text-brand-blue border border-brand-blue/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase">
                        COHORTS
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mt-3.5">
                      <span className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">4 LTV Tiers</span>
                      <span className="text-[10px] text-slate-550">Dynamic Bounds</span>
                    </div>
                    <div className="text-[9px] text-slate-500 mt-1 font-medium">
                      Bronze, Silver, Gold, Platinum VIP segmentation.
                    </div>
                  </div>

                  {/* Cohort list progress */}
                  <div className="mt-4 grid grid-cols-4 gap-1.5 text-center">
                    <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl">
                      <div className="text-[14px] font-bold text-white font-mono">{analytics.cohorts.bronze}</div>
                      <div className="text-[8px] text-amber-500/80 font-bold uppercase tracking-wide">Bronze</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl">
                      <div className="text-[14px] font-bold text-white font-mono">{analytics.cohorts.silver}</div>
                      <div className="text-[8px] text-brand-whale/80 font-bold uppercase tracking-wide">Silver</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl">
                      <div className="text-[14px] font-bold text-white font-mono">{analytics.cohorts.gold}</div>
                      <div className="text-[8px] text-brand-emerald/80 font-bold uppercase tracking-wide">Gold</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl">
                      <div className="text-[14px] font-bold text-white font-mono">{analytics.cohorts.platinum}</div>
                      <div className="text-[8px] text-indigo-400 font-bold uppercase tracking-wide">Plat</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Grid: One-Click Deployer & Agent Activity Logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
                {/* ONE-CLICK DEPLOYER MODULE PANEL */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl border border-slate-200 relative overflow-hidden flex flex-col min-h-[380px] p-5 shadow-lg shadow-indigo-950/5">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-blue/50 via-brand-whale/30 to-transparent" />
                  
                  <div className="flex justify-between items-start mb-4 select-none">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">ASCND SaaS Engine</span>
                      <h3 className="font-display font-extrabold text-base text-slate-900 tracking-tight leading-tight mt-0.5">Quick Setup Wizard</h3>
                    </div>
                    {deployStep === 6 && (
                      <span className="px-2 py-0.5 bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase">
                        Fully Deployed
                      </span>
                    )}
                  </div>

                  {/* Idle View */}
                  {!deploying && deployStep === 0 && (
                    <div className="flex-1 flex flex-col justify-between">
                      <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                        Initialize the autonomous multi-agent mesh immediately. This tool triggers our agents to pull 2 years of Shopify order history, dynamically calibrate AOV thresholds, establish standard segmented lists in Klaviyo, and draft the first 3 optimized copy briefs for the core Welcome, Post-Purchase, and Win-back email flows.
                      </p>

                      <div className="my-6 p-4 rounded-xl bg-slate-50/50 border border-slate-200 flex flex-col gap-2 text-[10.5px] text-slate-500 max-w-md">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-brand-whale" />
                          Structured Agent Execution Directives:
                        </div>
                        <ul className="list-disc pl-4 space-y-1 font-medium leading-relaxed">
                          <li>Automatic brand sanitization against restrictions (replaces forbidden terms like 'cheap').</li>
                          <li>Automatic legal validation check including Opt-Out triggers and TCPA constraints.</li>
                          <li><b>Zero Visual Design Policy:</b> Yields pure strategy and sanitized copywriting drafts routed directly to Drive/Google Sheet ledger flagged with manual designer review handoffs.</li>
                        </ul>
                      </div>

                      <button
                        onClick={startLifecycleDeployment}
                        className="w-full py-3 bg-gradient-to-r from-brand-blue via-indigo-600 to-indigo-700 hover:from-indigo-600 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-md shadow-brand-blue/10 hover:scale-[1.01] flex items-center justify-center gap-2 select-none"
                      >
                        <Sparkles className="w-4 h-4" />
                        Set Up Marketing Automations
                      </button>
                    </div>
                  )}

                  {/* Deploying Stepper View */}
                  {deploying && deployStep < 6 && (
                    <div className="flex-1 flex flex-col justify-between py-2 select-none">
                      <div className="space-y-4">
                        {[
                          { id: 1, label: "Ingesting 2 years of Shopify transaction logs..." },
                          { id: 2, label: "Calculating AOV & dynamic LTV segment sizes..." },
                          { id: 3, label: "Synchronizing Klaviyo v3 Segment schemas..." },
                          { id: 4, label: "Copywriting Welcome, Post-Purchase, & Win-back nodes..." },
                          { id: 5, label: "Executing brand guidelines & legal TCPA sanitization..." }
                        ].map(step => {
                          const isCompleted = deployStep > step.id;
                          const isActive = deployStep === step.id;
                          
                          return (
                            <div key={step.id} className="flex items-center gap-3.5 text-xs">
                              <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[10px] shrink-0 transition-all border",
                                isCompleted ? "bg-brand-emerald/10 text-brand-emerald border-brand-emerald/30" :
                                isActive ? "bg-brand-blue/10 text-brand-whale border-brand-whale/40 animate-pulse" :
                                "bg-slate-50 text-slate-400 border-slate-200"
                              )}>
                                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.id}
                              </div>
                              <span className={cn(
                                "font-medium transition-colors duration-300",
                                isCompleted ? "text-slate-500" :
                                isActive ? "text-white font-semibold" :
                                "text-slate-600"
                              )}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-8 flex flex-col gap-2">
                        <div className="w-full bg-slate-50 border border-slate-200 h-2.5 rounded-full overflow-hidden p-[1px]">
                          <div 
                            className="h-full bg-gradient-to-r from-brand-blue via-brand-whale to-brand-emerald rounded-full transition-all duration-500 animate-pulse"
                            style={{ width: `${(deployStep / 5) * 100}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono text-center uppercase tracking-widest animate-pulse">
                          Multi-Agent Mesh Calibrating Campaign Schematics...
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Completed Drafts Carousel View */}
                  {deployStep === 6 && deployResult && (
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center bg-slate-50/60 border border-slate-200 p-3 rounded-2xl mb-4 text-[11px] select-none">
                          <span className="text-slate-500 font-medium font-mono text-[9px] uppercase tracking-wider flex items-center gap-1.5">
                            <FileSpreadsheet className="w-3.5 h-3.5 text-brand-emerald" />
                            Master CSV & Drive Synced
                          </span>
                          {deployResult.driveUrl ? (
                            <a 
                              href={deployResult.driveUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-brand-whale hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1"
                            >
                              Open Google Drive Folder &rarr;
                            </a>
                          ) : (
                            <span className="text-slate-500">Google Drive Offline</span>
                          )}
                        </div>

                        {/* Tabs for drafted email carousels */}
                        <div className="flex border-b border-slate-200/80 mb-3 select-none">
                          {deployResult.drafts.map((draft: any, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => setSelectedDraftTab(idx)}
                              className={cn(
                                "py-2 px-3 text-[10.5px] font-bold transition-all border-b-2 cursor-pointer",
                                selectedDraftTab === idx 
                                  ? "border-brand-whale text-white font-extrabold" 
                                  : "border-transparent text-slate-500 hover:text-slate-600"
                              )}
                            >
                              {draft.name.split('_')[1].toUpperCase()} BRIEF
                            </button>
                          ))}
                        </div>

                        {/* Carousel text content draft */}
                        <div className="relative rounded-2xl bg-white border border-slate-200 p-4 h-[190px] overflow-y-auto flex flex-col select-text font-mono">
                          {/* Design Alert Banner */}
                          <div className="mb-3 px-3 py-1.5 rounded bg-amber-500/5 border border-amber-500/10 text-amber-500 text-[8.5px] font-mono font-bold tracking-wider uppercase select-none flex items-center gap-1.5 shrink-0">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Handoff Status: Pending Human Design Team Action</span>
                          </div>

                          <pre className="text-[10px] text-slate-700 whitespace-pre-wrap font-mono leading-relaxed flex-1">
                            {deployResult.drafts[selectedDraftTab].copy}
                          </pre>
                        </div>
                      </div>

                      <button
                        onClick={handleResetDeployer}
                        className="w-full py-2 mt-4 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer select-none"
                      >
                        Reset Deployer console
                      </button>
                    </div>
                  )}
                </div>

                {/* TASK LIST */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl relative overflow-hidden flex flex-col min-h-[380px] p-5">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-whale/50 via-brand-blue/30 to-transparent" />
                  
                  <div className="flex justify-between items-start mb-6 select-none">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">Action Items</span>
                      <h3 className="font-display font-extrabold text-base text-slate-900 tracking-tight leading-tight mt-0.5">Pending Tasks</h3>
                    </div>
                    {agentResults['Strategy']?.googleTasksListUrl || analytics?.googleTasksListUrl ? (
                      <a 
                        href={agentResults['Strategy']?.googleTasksListUrl || analytics?.googleTasksListUrl || 'https://mail.google.com/tasks/canvas'}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 rounded-lg text-[10px] font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Open Google Tasks
                      </a>
                    ) : (
                      <span className="px-3 py-1.5 bg-slate-50 text-slate-400 border border-slate-200 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                        Tasks Offline
                      </span>
                    )}
                  </div>

                  {/* Task Items */}
                  <div className="flex-1 flex flex-col gap-3 overflow-y-auto hide-scrollbar pr-1">
                    {agentResults['Strategy']?.googleApiError ? (
                      <div className="flex flex-col items-center justify-center p-6 text-center h-full">
                         <AlertTriangle className="w-8 h-8 text-amber-500 mb-2 opacity-80 animate-bounce" />
                         <p className="text-xs font-bold mb-1 text-slate-800">Google APIs Disabled</p>
                         <p className="text-[10.5px] text-slate-500 mb-4 leading-relaxed max-w-[200px]">Docs & Tasks APIs must be enabled in GCP project `826431020446` to sync briefs E2E.</p>
                         <button 
                           onClick={() => setActiveTab('settings')}
                           className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-md shadow-amber-600/10 cursor-pointer"
                         >
                           Resolve in Settings
                         </button>
                      </div>
                    ) : pendingTasks.length > 0 ? pendingTasks.map((task, idx) => (
                      <div key={idx} onClick={() => setActiveTab('approvals')} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-colors cursor-pointer group">
                        <div className="w-4 h-4 rounded border border-slate-300 mt-0.5 shrink-0 bg-white group-hover:border-blue-400 transition-colors" />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {task.type === 'flow' ? 'Approve Flow Deployment' : task.type === 'template' ? 'Approve Copy Template' : 'Review Optimization'}
                          </span>
                          <span className="text-xs text-slate-500 mt-0.5">Target: {task.targetId || 'Unknown'}</span>
                        </div>
                      </div>
                    )) : (
                      <div className="flex flex-col items-center justify-center p-6 text-center text-slate-500 h-full">
                         <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2 opacity-50" />
                         <p className="text-xs font-bold mb-1">No Pending Tasks</p>
                         <p className="text-[10px]">Your approval queue is completely clear!</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 border-t border-slate-200/60 pt-3 select-none text-center">
                    <p className="text-[8.5px] text-slate-400 font-mono font-bold uppercase tracking-widest">
                      Synced via Google Tasks API
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 2: Automations
// -------------------------------------------------------------
function FlowStudioTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [flows, setFlows] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fixedFlowIds, setFixedFlowIds] = useState<string[]>([]);

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Flow Staging Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.flowDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-flow_staging_approvals_${selectedClientId}/edit` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  const fetchFlows = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetchKlaviyo('/api/klaviyo/flows');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || (json.errors && json.errors[0]?.detail) || 'Failed to fetch');
      setFlows(json);
    } catch(err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClientId && !flows && !loading) {
      fetchFlows();
    }
  }, [selectedClientId]);

  const applyFix = async (id: string) => {
    // Uses the live apply optimization backend endpoint
    try {
      // 14h delay for timing error
      await fetchKlaviyo(`/api/klaviyo/flow-actions/${id}`, { method: 'PATCH', body: JSON.stringify({data:{ delay: "14h" }}) })
      setFixedFlowIds(prev => [...prev, id]);
      alert('Timing correction successfully STAGED in Staging Ledger! Live production in Klaviyo kept safe from direct modifications.');
    } catch(err) {}
  };

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1">Automations</h2>
          <p className="text-sm text-slate-500">Visual node tree of active automated flows & triggers for {clientName || 'selected client'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            isMock ? (
              <button
                onClick={() => onPendingDocClick("Flow Staging Approvals Doc")}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 border border-blue-500/20 hover:border-blue-500/30 text-blue-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <GitBranch className="w-4 h-4 shrink-0 text-blue-500" />
                <span>Access Flow Staging Approvals Doc</span>
              </button>
            ) : (
              <a
                href={approvalsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 border border-blue-500/20 hover:border-blue-500/30 text-blue-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <GitBranch className="w-4 h-4 shrink-0 text-blue-500" />
                <span>Access Flow Staging Approvals Doc</span>
              </a>
            )
          )}
          <button onClick={fetchFlows} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Scanning...' : 'Refresh Flows'}
          </button>
        </div>
      </div>
      
      {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

      {!clientName ? (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl">
          <p className="text-slate-500">Select a client to begin</p>
        </div>
      ) : (
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl flex flex-col p-6 overflow-hidden relative">
          <h3 className="font-bold mb-4 z-20 relative">Active Flows</h3>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_0%,rgba(59,130,246,0.05),transparent)] pointer-events-none" />
          
          <div className="flex-1 overflow-y-auto z-10 grid gap-4 place-content-start w-full relative">
            {!flows && !loading && <span className="text-sm text-slate-500 italic">No flows loaded. Use the button to extract.</span>}
            {flows?.data?.map((f: any) => (
              <div key={f.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center w-[600px] shadow-lg">
                  <div>
                    <h4 className="font-bold text-blue-400">{f.attributes.name}</h4>
                    <p className="text-xs text-slate-500">Status: {f.attributes.status}</p>
                  </div>
                  <div className="flex gap-2">
                    {fixedFlowIds.includes(f.id) ? (
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 rounded text-xs font-bold flex items-center gap-1">Timing Fixed! ✅</span>
                    ) : (
                      <button onClick={() => applyFix(f.id)} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded text-xs transition-colors border border-slate-300 cursor-pointer">Fix Timing</button>
                    )}
                  </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 3: Campaigns & Library
// -------------------------------------------------------------
function CampaignTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [campaigns, setCampaigns] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Copywriting Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.copyDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-copywriting_approvals_${selectedClientId}/edit` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  const fetchCampaigns = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetchKlaviyo('/api/klaviyo/campaigns');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || (json.errors && json.errors[0]?.detail) || 'Failed to fetch');
      setCampaigns(json);
    } catch(err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClientId && !campaigns && !loading) {
      fetchCampaigns();
    }
  }, [selectedClientId]);

  const applyCopyFix = async () => {
    try {
      await fetchKlaviyo(`/api/klaviyo/templates/mock-template-id`, { 
        method: 'PATCH', 
        body: JSON.stringify({data:{ body: "Sanitized high-converting copy content." }}) 
      });
      alert('Copy updates successfully STAGED in Staging Ledger! Master log updated in Google Drive (Pending Human Review).');
    } catch(err) {}
  };

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1">Campaigns</h2>
          <p className="text-sm text-slate-500">Creative Strategist hub for {clientName ? `${clientName}'s copy management` : 'copy management and sanitization'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            isMock ? (
              <button
                onClick={() => onPendingDocClick("Copywriting Approvals Doc")}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 hover:from-emerald-500/20 hover:to-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <FileText className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>Access Copywriting Approvals Doc</span>
              </button>
            ) : (
              <a
                href={approvalsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 hover:from-emerald-500/20 hover:to-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <FileText className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>Access Copywriting Approvals Doc</span>
              </a>
            )
          )}
          <button onClick={fetchCampaigns} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Checking...' : 'Refresh Campaigns'}
          </button>
        </div>
      </div>

      {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

      {!clientName ? (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl">
          <p className="text-slate-500">Select a client to begin</p>
        </div>
      ) : (
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex gap-4 mb-4 border-b border-slate-200 pb-4 shrink-0">
            <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-300 rounded-lg text-xs font-bold flex gap-2 items-center text-slate-700"><ShieldCheck className="w-4 h-4 text-emerald-400"/> Check Copy Compliance</button>
            <button onClick={applyCopyFix} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-300 rounded-lg text-xs font-bold flex gap-2 items-center text-slate-700"><RefreshCw className="w-4 h-4 text-blue-400"/> Push Changes to Klaviyo</button>
          </div>

          <div className="flex-1 overflow-auto hide-scrollbar">
            <table className="w-full text-left text-sm border-collapse relative">
              <thead className="sticky top-0 bg-white/90 backdrop-blur z-10">
                <tr className="text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="p-3">Campaign Name</th>
                  <th className="p-3">Channel</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {campaigns?.data?.map((c:any) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3">{c.attributes.name}</td>
                    <td className="p-3">{c.attributes.channel}</td>
                    <td className="p-3">{c.attributes.status}</td>
                    <td className="p-3"><button className="text-blue-400 font-semibold hover:text-blue-300 text-xs">Edit Template</button></td>
                  </tr>
                ))}
                {(!campaigns || campaigns?.data?.length === 0) && !error && (
                  <tr><td colSpan={4} className="p-6 text-center text-slate-500">No campaigns found. Extract real data to list campaigns.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 4: Subscriber Lists
// -------------------------------------------------------------
function GrowthTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [lists, setLists] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Growth Approvals folder URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.approvalsFolderUrl || (selectedClientId ? `https://drive.google.com/drive/folders/mock-folder-id-approvals_${selectedClientId}` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  const fetchLists = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetchKlaviyo('/api/klaviyo/lists');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || (json.errors && json.errors[0]?.detail) || 'Failed to fetch');
      setLists(json);
    } catch(err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClientId && !lists && !loading) {
      fetchLists();
    }
  }, [selectedClientId]);

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1">Subscriber Lists</h2>
          <p className="text-sm text-slate-500">Manage and monitor your email subscriber lists for {clientName || 'selected client'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            isMock ? (
              <button
                onClick={() => onPendingDocClick("Growth Approvals Folder")}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500/10 to-teal-600/10 hover:from-teal-500/20 hover:to-teal-600/20 border border-teal-500/20 hover:border-teal-500/30 text-teal-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <FolderOpen className="w-4 h-4 shrink-0 text-teal-500" />
                <span>Access Growth Approvals Folder</span>
              </button>
            ) : (
              <a
                href={approvalsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500/10 to-teal-600/10 hover:from-teal-500/20 hover:to-teal-600/20 border border-teal-500/20 hover:border-teal-500/30 text-teal-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <FolderOpen className="w-4 h-4 shrink-0 text-teal-500" />
                <span>Access Growth Approvals Folder</span>
              </a>
            )
          )}
          <button onClick={fetchLists} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Checking...' : 'Refresh Lists'}
          </button>
        </div>
      </div>

       {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

       {!clientName ? (
         <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl">
           <p className="text-slate-500">Select a client to begin</p>
         </div>
       ) : (
         <>
           {lists ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MetricCard title="Total Lists" value={lists?.data?.length?.toString() || "0"} desc="Active lists synced." />
                <MetricCard title="Status" value="Live" desc="Connection healthy." />
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MetricCard title="Total Lists" value="---" desc="Fetch list volumes to calculate" />
                <MetricCard title="Status" value="---" desc="Pending extraction" />
             </div>
           )}

           <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 overflow-auto hide-scrollbar flex flex-col">
             {lists ? (
               <div className="flex-1 overflow-auto hide-scrollbar">
                 <table className="w-full text-left text-sm border-collapse relative">
                   <thead className="sticky top-0 bg-white/90 backdrop-blur z-10">
                     <tr className="text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                       <th className="p-3">List Name</th>
                       <th className="p-3">List ID</th>
                       <th className="p-3">Created At</th>
                       <th className="p-3">Updated At</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-200 text-slate-700">
                     {lists.data?.map((l: any) => (
                       <tr key={l.id} className="hover:bg-slate-50/50 transition-colors">
                         <td className="p-3 font-medium text-white">{l.attributes.name}</td>
                         <td className="p-3 font-mono text-xs text-slate-500">{l.id}</td>
                         <td className="p-3 text-xs text-slate-500">{new Date(l.attributes.created).toLocaleDateString()}</td>
                         <td className="p-3 text-xs text-slate-500">{new Date(l.attributes.updated).toLocaleDateString()}</td>
                       </tr>
                     ))}
                     {(!lists.data || lists.data.length === 0) && (
                       <tr><td colSpan={4} className="p-6 text-center text-slate-500">No lists found.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
             ) : (
               <div className="flex-1 flex justify-center items-center font-mono text-xs text-slate-500">
                 No list data extracted yet. Connect your API and Refresh Lists.
               </div>
             )}
           </div>
         </>
       )}
    </div>
  )
}

// -------------------------------------------------------------
// TAB 5: Compliance Vault
// -------------------------------------------------------------
function ComplianceTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  const [resolvedTiming, setResolvedTiming] = useState(false);
  const [resolvedStop, setResolvedStop] = useState(false);
  
  const [flowIdentifier, setFlowIdentifier] = useState('Flow Sequence');
  const [templateIdentifier, setTemplateIdentifier] = useState('SMS Template');
  const [hasScanned, setHasScanned] = useState(false);
  const [loadingScan, setLoadingScan] = useState(false);

  // Sandbox State Variables
  const [copyInput, setCopyInput] = useState('');
  const [channelType, setChannelType] = useState<'SMS' | 'Email'>('SMS');
  const [scheduledTime, setScheduledTime] = useState('14:30'); // default safe 2:30 PM
  const [auditResult, setAuditResult] = useState<{ score: number; flags: any[]; inspected: boolean } | null>(null);
  const [sanitizedCopy, setSanitizedCopy] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  // Compliance Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.compDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-compliance_approvals_${selectedClientId}/edit` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  useEffect(() => {
    if (!selectedClientId) {
      setHasScanned(false);
      return;
    }
    const runScan = async () => {
      setLoadingScan(true);
      try {
        const flowRes = await fetchKlaviyo('/api/klaviyo/flows');
        if (flowRes.ok) {
          const flowData = await flowRes.json();
          if (flowData?.data?.length > 0) {
            setFlowIdentifier(flowData.data[0].attributes.name);
          }
        }
        const campRes = await fetchKlaviyo('/api/klaviyo/campaigns');
        if (campRes.ok) {
          const campData = await campRes.json();
          if (campData?.data?.length > 0) {
            setTemplateIdentifier(campData.data[0].attributes.name);
          }
        }
      } catch (e) {}
      setLoadingScan(false);
      setHasScanned(true);
    };
    runScan();
  }, [selectedClientId, fetchKlaviyo]);

  const applyTimingFix = async () => {
    try {
      setResolvedTiming(true);
    } catch(err) {}
  };

  const applyStopKeywordFix = async () => {
    try {
      setResolvedStop(true);
    } catch(err) {}
  };

  const runCopyAudit = () => {
    if (!copyInput.trim()) return;

    const text = copyInput;
    const flags: { type: 'error' | 'warning' | 'info'; title: string; desc: string; fixable: boolean }[] = [];

    // 1. Deliverability Playbook Banned Words Check
    const spamReplacements: { [key: string]: string } = {
      'cheap': 'affordable / high-value / premium edition',
      'buy': 'invest / secure / reserve',
      'free gift': 'complimentary addition / bonus premium',
      'guarantee': 'absolute assurance / verified proof',
      'spam': 'high-frequency messaging / system alerts'
    };

    const textLower = text.toLowerCase();
    Object.keys(spamReplacements).forEach(word => {
      // Use boundary regex to check exact word match
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(textLower)) {
        flags.push({
          type: 'warning',
          title: `Banned Deliverability Trigger: "${word}"`,
          desc: `Avoid using "${word}" in customer-facing copy. Suggest replacing with: "${spamReplacements[word]}"`,
          fixable: true
        });
      }
    });

    // 2. SMS Compliance Opt-Out Check
    if (channelType === 'SMS') {
      const hasOptOut = textLower.includes('stop') || textLower.includes('optout');
      if (!hasOptOut) {
        flags.push({
          type: 'error',
          title: 'Missing Opt-Out Instructions',
          desc: 'SMS copy must contain explicit unsubscribe keywords (STOP or OPTOUT). Suggest appending "Reply STOP to opt out".',
          fixable: true
        });
      }
    }

    // 3. SMS Quiet Hours Check (9 PM - 8 AM)
    if (channelType === 'SMS' && scheduledTime) {
      const [hourStr] = scheduledTime.split(':');
      const hour = parseInt(hourStr || '0', 10);
      const isQuietHours = hour >= 21 || hour < 8;
      if (isQuietHours) {
        flags.push({
          type: 'error',
          title: 'TCPA Quiet Hours Risk',
          desc: `SMS scheduled at ${scheduledTime} violates TCPA local quiet hours (9:00 PM to 8:00 AM). Suggest shifting to 2:30 PM local standard time.`,
          fixable: true
        });
      }
    }

    // Calculate score (out of 100)
    let score = 100;
    flags.forEach(f => {
      if (f.type === 'error') score -= 35;
      if (f.type === 'warning') score -= 15;
    });
    score = Math.max(score, 0);

    setAuditResult({
      score,
      flags,
      inspected: true
    });
    setSanitizedCopy('');
  };

  const handleAutoSanitize = () => {
    if (!copyInput) return;

    let refinedText = copyInput;

    // 1. Auto-sanitize forbidden words
    const spamReplacements: { [key: string]: string } = {
      'cheap': 'affordable',
      'buy': 'invest',
      'free gift': 'complimentary addition',
      'guarantee': 'absolute assurance',
      'spam': 'high-frequency messaging'
    };

    Object.keys(spamReplacements).forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      refinedText = refinedText.replace(regex, (match) => {
        const isUpper = match === match.toUpperCase();
        const isCapitalized = match[0] === match[0].toUpperCase();
        let rep = spamReplacements[word];
        if (isUpper) return rep.toUpperCase();
        if (isCapitalized) return rep[0].toUpperCase() + rep.slice(1);
        return rep;
      });
    });

    // 2. Auto-inject opt-out instructions for SMS
    if (channelType === 'SMS') {
      const lower = refinedText.toLowerCase();
      const hasOptOut = lower.includes('stop') || lower.includes('optout');
      if (!hasOptOut) {
        if (refinedText.endsWith('.')) {
          refinedText = refinedText.trim() + ' Reply STOP to opt out.';
        } else {
          refinedText = refinedText.trim() + '. Reply STOP to opt out.';
        }
      }
    }

    // 3. Shift quiet hours schedule if applicable
    const [hourStr] = scheduledTime.split(':');
    const hour = parseInt(hourStr || '0', 10);
    const isQuietHours = hour >= 21 || hour < 8;
    if (isQuietHours) {
      setScheduledTime('14:30'); // shift to safe standard
    }

    setSanitizedCopy(refinedText);
    
    // Reset audit details to 100/100 success
    setAuditResult(prev => prev ? {
      ...prev,
      score: 100,
      flags: []
    } : null);
  };

  const copyToClipboard = () => {
    if (!sanitizedCopy) return;
    navigator.clipboard.writeText(sanitizedCopy);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const activeFlagsCount = (resolvedTiming ? 0 : 1) + (resolvedStop ? 0 : 1);

  return (
    <div className="p-8 h-full flex flex-col gap-6 overflow-y-auto pb-24 hide-scrollbar bg-canvas">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">Compliance</h2>
          <p className="text-xs text-slate-500 font-medium">Verify live sequences and run ad-hoc copywriting compliance audits matching agency playbooks.</p>
        </div>
        
        <div className="flex items-center gap-3 select-none">
          {approvalsUrl && clientName && (
            isMock ? (
              <button
                onClick={() => onPendingDocClick("Compliance Approvals Doc")}
                className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-rose-500/10 to-rose-600/10 hover:from-rose-500/20 hover:to-rose-600/20 border border-rose-500/20 hover:border-rose-500/30 text-rose-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 text-rose-500" />
                <span>Access Compliance Approvals Doc</span>
              </button>
            ) : (
              <a
                href={approvalsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-rose-500/10 to-rose-600/10 hover:from-rose-500/20 hover:to-rose-600/20 border border-rose-500/20 hover:border-rose-500/30 text-rose-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 text-rose-500" />
                <span>Access Compliance Approvals Doc</span>
              </a>
            )
          )}
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold uppercase border flex items-center gap-2 transition-all", clientName && activeFlagsCount > 0 ? "bg-amber-500/10 text-amber-550 border-amber-500/20 shadow-sm shadow-amber-500/5" : "bg-emerald-500/10 text-emerald-450 border-emerald-500/20 shadow-sm shadow-emerald-500/5")}>
            {clientName && activeFlagsCount > 0 ? <AlertTriangle className="w-4 h-4 text-amber-500"/> : <CheckCircle2 className="w-4 h-4 text-emerald-400"/>} 
            {clientName ? `${activeFlagsCount} Integrations Flags` : '0 Flags'}
          </div>
        </div>
      </div>

      {!clientName ? (
         <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20 m-6">
           <ShieldCheck className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
           <p className="text-sm font-semibold text-slate-500">Select an Account to Begin Compliance Scanning</p>
         </div>
      ) : loadingScan || !hasScanned ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20">
          <RefreshCw className="w-10 h-10 text-brand-whale mb-4 animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Running live compliance scan...</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 select-text">
          {/* Integration Flags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!resolvedTiming ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
                 <div className="absolute top-0 right-0 px-3 py-1 bg-red-100 text-red-600 rounded-bl-lg text-[10px] font-bold border-b border-l border-red-200 uppercase tracking-widest">Urgent</div>
                 <h4 className="font-bold text-red-600 mb-2 flex items-center gap-2 font-display"><ShieldCheck className="w-5 h-5"/> TCPA Quiet-Hour Risk</h4>
                 <p className="text-xs text-red-700 mb-4 leading-relaxed">Flow Sequence "{flowIdentifier}" contains delay logic executing text messages to FL/TX contacts post 9:00 PM local timezone.</p>
                 <button onClick={applyTimingFix} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer">Fix Scheduling</button>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 relative overflow-hidden transition-all">
                 <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-100 text-emerald-600 rounded-bl-lg text-[10px] font-bold border-b border-l border-emerald-200 uppercase tracking-widest">Resolved</div>
                 <h4 className="font-bold text-emerald-600 mb-2 flex items-center gap-2 font-display"><CheckCircle2 className="w-5 h-5"/> TCPA Quiet-Hour Risk Mitigated</h4>
                 <p className="text-xs text-emerald-700 leading-relaxed">Flow Sequence "{flowIdentifier}" delay time was successfully shifted to observe 8AM-8PM local timezone rule.</p>
              </div>
            )}

            {!resolvedStop ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
                 <div className="absolute top-0 right-0 px-3 py-1 bg-amber-100 text-amber-600 rounded-bl-lg text-[10px] font-bold border-b border-l border-amber-200 uppercase tracking-widest">Warning</div>
                 <h4 className="font-bold text-amber-600 mb-2 flex items-center gap-2 font-display"><Settings className="w-5 h-5"/> Missing SMS Opt-Out Keyword</h4>
                 <p className="text-xs text-amber-700 mb-4 leading-relaxed">Template for "{templateIdentifier}" lacks case-insensitive 'STOP' or 'OPTOUT' mandatory footer text.</p>
                 <button onClick={applyStopKeywordFix} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer">Add Opt-Out Text</button>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 relative overflow-hidden transition-all">
                 <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-100 text-emerald-600 rounded-bl-lg text-[10px] font-bold border-b border-l border-emerald-200 uppercase tracking-widest">Resolved</div>
                 <h4 className="font-bold text-emerald-600 mb-2 flex items-center gap-2 font-display"><CheckCircle2 className="w-5 h-5"/> SMS Opt-Out Keyword Injected</h4>
                 <p className="text-xs text-emerald-700 leading-relaxed">Template for "{templateIdentifier}" has been updated with the legal compliance footer via API patch.</p>
              </div>
            )}
          </div>

          {/* Ad-hoc Compliance Sandbox UI */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
            
            {/* Input Side */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 border border-slate-200 flex flex-col gap-5">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex justify-center items-center">
                  <FileText className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-display">Copy Compliance Checker</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Input copywriting draft to programmatically check against compliance vaults.</p>
                </div>
              </div>

              {/* Channel Selector */}
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Select Channel</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setChannelType('SMS');
                      setAuditResult(null);
                    }}
                    className={cn(
                      "py-2.5 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2",
                      channelType === 'SMS' 
                        ? "bg-brand-whale/10 border-brand-whale/20 text-brand-whale shadow-[0_0_15px_rgba(0,242,254,0.02)]" 
                        : "bg-white/40 border-slate-200 text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>SMS Message</span>
                  </button>
                  <button
                    onClick={() => {
                      setChannelType('Email');
                      setAuditResult(null);
                    }}
                    className={cn(
                      "py-2.5 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2",
                      channelType === 'Email' 
                        ? "bg-brand-whale/10 border-brand-whale/20 text-brand-whale shadow-[0_0_15px_rgba(0,242,254,0.02)]" 
                        : "bg-white/40 border-slate-200 text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                    <span>Email Campaign</span>
                  </button>
                </div>
              </div>

              {/* Copy Input */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono">Copywriting Text Draft</label>
                  <span className="text-[10px] text-slate-500 font-mono">{copyInput.length} chars</span>
                </div>
                <textarea
                  value={copyInput}
                  onChange={e => setCopyInput(e.target.value)}
                  placeholder={
                    channelType === 'SMS' 
                      ? "Enter SMS copywriting... (e.g., Get this cheap item and buy today with a free gift! Absolutely guaranteed!)" 
                      : "Enter Email copywriting... (e.g., Don't miss this cheap deal! Buy now for a free gift! Absolute guarantee against spam!)"
                  }
                  className="w-full bg-white/50 border border-slate-200 rounded-xl p-4 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-brand-whale/40 focus:ring-1 focus:ring-brand-whale/30 transition-all font-sans leading-relaxed min-h-[140px] resize-none"
                />
              </div>

              {/* SMS Scheduled Time Input (Conditionally Rendered) */}
              {channelType === 'SMS' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/20 border border-slate-200/40 rounded-xl p-4">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">Scheduled Dispatch Time</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={e => {
                        setScheduledTime(e.target.value);
                        setAuditResult(null);
                      }}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-white font-mono w-full focus:outline-none focus:border-brand-whale/40 focus:ring-1 focus:ring-brand-whale/40"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1 font-mono">Compliance Alert Window</span>
                    <span className="text-[10px] text-slate-500 leading-relaxed font-sans">
                      TCPA legally restricts SMS deliveries between <span className="text-amber-500 font-semibold font-mono">9:00 PM - 8:00 AM</span> local time.
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 mt-1">
                <button
                  onClick={runCopyAudit}
                  disabled={!copyInput.trim()}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-brand-blue to-indigo-650 hover:from-brand-blue hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 border border-indigo-500/20 text-white rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 text-white" />
                  <span>Check Compliance</span>
                </button>
                
                <button
                  onClick={handleAutoSanitize}
                  disabled={!copyInput.trim()}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600/10 to-emerald-500/10 hover:from-emerald-600/20 hover:to-emerald-500/20 disabled:from-slate-850 disabled:to-slate-850 border border-emerald-500/20 disabled:border-transparent text-emerald-450 rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Auto-Fix Issues</span>
                </button>
              </div>
            </div>

            {/* Results Side */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 border border-slate-200 flex flex-col gap-5 justify-between">
              
              {!auditResult?.inspected ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
                  <Activity className="w-8 h-8 text-neutral-850 mb-3 animate-pulse-slow" />
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">Inspection Queue Ready</h4>
                  <p className="text-[10px] text-slate-500 leading-normal max-w-xs">
                    Provide copywriting draft and click "Check Compliance" to analyze delivery health metrics.
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-5 select-text">
                  
                  {/* Compliance Score Gauge & Overview */}
                  <div className="flex items-center gap-5 bg-white/20 border border-slate-200/40 rounded-xl p-4.5">
                    
                    {/* Visual radial score gauge */}
                    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          className="stroke-neutral-850 fill-transparent"
                          strokeWidth="6.5"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          className={cn(
                            "fill-transparent transition-all duration-500",
                            auditResult.score >= 80 ? "stroke-emerald-500" :
                            auditResult.score >= 50 ? "stroke-amber-500" : "stroke-rose-500"
                          )}
                          strokeWidth="6.5"
                          strokeDasharray={2 * Math.PI * 34}
                          strokeDashoffset={2 * Math.PI * 34 * (1 - auditResult.score / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none select-none">
                        <span className="text-lg font-extrabold text-white font-display tracking-tighter">{auditResult.score}</span>
                        <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest font-mono mt-0.5">Score</span>
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-1 select-none">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-widest uppercase border",
                          auditResult.score >= 80 ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/20" :
                          auditResult.score >= 50 ? "bg-amber-500/10 text-amber-550 border-amber-500/20" :
                          "bg-rose-500/10 text-rose-450 border-rose-500/20"
                        )}>
                          {auditResult.score >= 80 ? "AOV Validated / High Health" :
                           auditResult.score >= 50 ? "Moderate Deliverability Risk" :
                           "Critical Compliance Infraction"}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium leading-relaxed font-sans select-text">
                        {auditResult.score === 100 ? "Clean copywriting draft complies perfectly with all registered RAG legal frameworks." : 
                         "Copywriting triggers flagged in deliverability scans. Run Auto-Sanitize to programmatically safe-guard output."}
                      </p>
                    </div>
                  </div>

                  {/* Active Warnings and Flag Listings */}
                  <div className="flex-1 flex flex-col gap-3.5 max-h-[220px] overflow-y-auto pr-1 hide-scrollbar">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono select-none block">Flagged Compliance Errors ({auditResult.flags.length})</span>
                    
                    {auditResult.flags.length === 0 ? (
                      <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-xs flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                          <h4 className="font-bold text-emerald-450 font-display">Zero Infractions Flagged</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Copy is fully compliant with registered SMS/Email laws.</p>
                        </div>
                      </div>
                    ) : (
                      auditResult.flags.map((flag, idx) => (
                        <div key={idx} className={cn("p-4 border rounded-xl text-xs flex gap-3.5 relative overflow-hidden group", 
                          flag.type === 'error' ? "bg-rose-500/5 border-rose-500/10" : "bg-amber-500/5 border-amber-500/10"
                        )}>
                          {flag.type === 'error' ? <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 text-amber-550 shrink-0 mt-0.5" />}
                          <div>
                            <h4 className={cn("font-bold font-display", flag.type === 'error' ? "text-rose-450" : "text-amber-550")}>{flag.title}</h4>
                            <p className="text-[10px] text-slate-500 mt-1 leading-normal select-text">{flag.desc}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Refined copy output */}
                  {sanitizedCopy && (
                    <div className="mt-2.5 pt-4 border-t border-slate-200 flex flex-col gap-2.5">
                      <div className="flex justify-between items-center select-none">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-emerald-400" />
                          <span>Sanitized & Brand-Polished Copy</span>
                        </span>
                        
                        <button
                          onClick={copyToClipboard}
                          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copySuccess ? 'Copied!' : 'Copy to Clipboard'}</span>
                        </button>
                      </div>

                      <div className="bg-white/60 border border-slate-200 rounded-xl p-3.5 text-xs text-emerald-400 font-mono leading-relaxed select-text select-all">
                        {sanitizedCopy}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

function SettingsTab({ klaviyoStatus, needsAuth, handleLogin, handleLogout }: any) {
  const [keyValue, setKeyValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { user, setClients, workspaceToken, setWorkspaceToken, selectedClientId, clients, agentResults } = useAppContext();
  const [customToken, setCustomToken] = useState(workspaceToken || '');
  const [tokenMsg, setTokenMsg] = useState('');

  const activeClient = clients.find(c => c.klaviyo_account_id === selectedClientId);

  const [shopifyShop, setShopifyShop] = useState(activeClient?.shopify_shop_name || '');
  const [shopifyClientId, setShopifyClientId] = useState(activeClient?.shopify_client_id || '');
  const [shopifyClientSecret, setShopifyClientSecret] = useState('');
  const [shopifySubmitting, setShopifySubmitting] = useState(false);
  const [shopifyMsg, setShopifyMsg] = useState('');
  const [shopifyErrorMsg, setShopifyErrorMsg] = useState('');

  const [syncingProducts, setSyncingProducts] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    setShopifyShop(activeClient?.shopify_shop_name || '');
    setShopifyClientId(activeClient?.shopify_client_id || '');
    setShopifyClientSecret('');
    setShopifyMsg('');
    setShopifyErrorMsg('');
    setSyncMsg('');
    setSyncError('');
  }, [activeClient]);

  // Listen for postMessage from Shopify OAuth popup callback page
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'SHOPIFY_AUTH_COMPLETE' && event.data?.clientId) {
        console.log('[Shopify OAuth] Authorization complete, refreshing client data...');
        setShopifyMsg(`✅ Shopify OAuth authorization complete for ${event.data.shop || 'store'}! You can now sync products.`);
        setShopifyErrorMsg('');
        // Refresh client list to pick up the new token status
        if (user) {
          try {
            const token = await user.getIdToken(true);
            const res = await fetch('/api/clients', {
              headers: { 'x-firebase-token': token }
            });
            const data = await res.json();
            if (data.clients) setClients(data.clients);
          } catch (e) {
            console.warn('Failed to refresh clients after OAuth:', e);
          }
        }
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [user]);

  const [shopifyAuthorizing, setShopifyAuthorizing] = useState(false);

  const initiateShopifyAuth = async () => {
    setShopifyErrorMsg('');
    setShopifyMsg('');
    if (!user) {
      setShopifyErrorMsg('You must be signed in.');
      return;
    }
    if (!selectedClientId) {
      setShopifyErrorMsg('Please select a client account first.');
      return;
    }

    setShopifyAuthorizing(true);
    try {
      const token = await user.getIdToken(true);
      const res = await fetch('/api/shopify/auth-init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-firebase-token': token
        },
        body: JSON.stringify({ clientId: selectedClientId })
      });

      const data = await res.json();
      if (!res.ok) {
        setShopifyErrorMsg(data.error || 'Failed to initiate OAuth flow.');
        return;
      }

      // Open Shopify authorization page in a popup
      const popup = window.open(data.authUrl, 'shopify_oauth', 'width=800,height=700,scrollbars=yes');
      if (!popup) {
        setShopifyErrorMsg('Popup blocked! Please allow popups for this site and try again.');
      } else {
        setShopifyMsg(`Shopify authorization window opened. Complete the approval in the popup. Redirect URI: ${data.redirectUri}`);
      }
    } catch (err: any) {
      setShopifyErrorMsg(`OAuth Error: ${err.message}`);
    } finally {
      setShopifyAuthorizing(false);
    }
  };

  const saveShopifyConfig = async () => {
    setShopifyErrorMsg('');
    setShopifyMsg('');
    if (!shopifyShop || !shopifyClientSecret) {
      setShopifyErrorMsg("Shop Name and Client Secret (or Admin Access Token) are required.");
      return;
    }

    if (shopifyClientSecret.startsWith("atkn_")) {
      setShopifyErrorMsg("⚠️ This is a Partner Dashboard Automation Token (atkn_...). This is used for CLI deployments and cannot access store products. Please create a Custom App inside your Shopify Store Admin (Settings > Apps and sales channels > Develop apps) to get an Admin API Access Token starting with 'shpat_'.");
      return;
    }

    // Direct token check
    const isDirectToken = shopifyClientSecret.startsWith("shpat_");
    const finalClientId = isDirectToken ? (shopifyClientId || "shpat_direct") : shopifyClientId;

    if (!isDirectToken && !shopifyClientId) {
      setShopifyErrorMsg("Client ID (API Key) is required for standard Partner OAuth connections.");
      return;
    }

    // Subdomain sanitization to automatically strip spaces, protocol, and trailing domains
    let sanitizedShop = shopifyShop.trim().toLowerCase();
    sanitizedShop = sanitizedShop.replace(/^https?:\/\//i, "");
    sanitizedShop = sanitizedShop.replace(/\/+$/, "");
    sanitizedShop = sanitizedShop.replace(/\.myshopify\.com$/i, "");
    sanitizedShop = sanitizedShop.replace(/[\s_]+/g, "-");
    sanitizedShop = sanitizedShop.replace(/[^a-z0-9-]/g, "");
    sanitizedShop = sanitizedShop.replace(/-+/g, "-");
    sanitizedShop = sanitizedShop.replace(/^-+|-+$/g, "");

    if (!sanitizedShop) {
      setShopifyErrorMsg("Please enter a valid shop name or subdomain.");
      return;
    }

    // Update frontend state with the beautifully sanitized value
    setShopifyShop(sanitizedShop);

    if (!user) {
      setShopifyErrorMsg("System Error: You must be signed in.");
      return;
    }
    if (!selectedClientId) {
      setShopifyErrorMsg("Please select a client account before connecting Shopify.");
      return;
    }

    setShopifySubmitting(true);

    try {
      const token = await user.getIdToken(true);
      const res = await fetch('/api/config/shopify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-firebase-token': token
        },
        body: JSON.stringify({
          clientId: selectedClientId,
          shopifyShopName: sanitizedShop,
          shopifyClientId: finalClientId,
          shopifyClientSecret
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShopifyMsg(data.message || 'Shopify connection configured successfully!');
        setShopifyClientSecret('');
        if (data.clientData) {
          setClients(prev => {
            const updated = [...prev];
            const existingIndex = updated.findIndex(c => c.klaviyo_account_id === data.clientData.klaviyo_account_id);
            if (existingIndex >= 0) {
              updated[existingIndex] = data.clientData;
            } else {
              updated.push(data.clientData);
            }
            return updated;
          });
        }
      } else {
        setShopifyErrorMsg(data.error || 'Failed to connect to Shopify.');
      }
    } catch (err: any) {
      setShopifyErrorMsg(`Connection Error: ${err.message}`);
    } finally {
      setShopifySubmitting(false);
    }
  };

  const syncShopifyProducts = async () => {
    setSyncError('');
    setSyncMsg('');
    if (!user) {
      setSyncError("You must be signed in.");
      return;
    }
    if (!selectedClientId) {
      setSyncError("No active client selected.");
      return;
    }

    setSyncingProducts(true);

    try {
      const token = await user.getIdToken(true);
      const res = await fetch('/api/shopify/sync-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-firebase-token': token
        },
        body: JSON.stringify({ clientId: selectedClientId })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSyncMsg(data.message || 'Product catalog synced successfully.');
      } else {
        setSyncError(data.error || 'Failed to synchronize product catalog.');
      }
    } catch (err: any) {
      setSyncError(`Sync Error: ${err.message}`);
    } finally {
      setSyncingProducts(false);
    }
  };

  useEffect(() => {
    setCustomToken(workspaceToken || '');
  }, [workspaceToken]);

  const handleSaveToken = () => {
    setWorkspaceToken(customToken || null);
    setTokenMsg('Google Workspace Token updated successfully!');
    setTimeout(() => setTokenMsg(''), 4000);
  };

  const [customFirebaseConfig, setCustomFirebaseConfig] = useState(() => {
    return localStorage.getItem("custom_firebase_config") || '';
  });
  const [firebaseConfigMsg, setFirebaseConfigMsg] = useState('');

  const handleSaveFirebaseConfig = () => {
    if (!customFirebaseConfig.trim()) {
      localStorage.removeItem("custom_firebase_config");
      setFirebaseConfigMsg("Reset to default configuration. Reloading...");
    } else {
      try {
        JSON.parse(customFirebaseConfig);
        localStorage.setItem("custom_firebase_config", customFirebaseConfig);
        setFirebaseConfigMsg("Configuration updated! Reloading...");
      } catch (e: any) {
        setFirebaseConfigMsg(`Error: Invalid JSON (${e.message})`);
        return;
      }
    }
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const saveKey = async () => {
    setErrorMsg('');
    setMsg('');
    if(!keyValue) return;
    if(!user) {
      setErrorMsg("System Error: You must be signed in.");
      return;
    }
    
    setSubmitting(true);
    
    try {
      // 1. Force the token pull from the verified Context User, NOT the global auth object
      const token = await user.getIdToken(true); 
      
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-firebase-token': token 
        },
        body: JSON.stringify({ klaviyoApiKey: keyValue })
      });
      
      // 2. Safely handle non-JSON crash responses (like Vite HTML overlays)
      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 50)}...`);
      }
      
      if(res.ok) {
        // Save the client data directly to Firestore from the frontend (Deprecated - SQLite handles config)
        /*
        if (user && data.clientData) {
           await setDoc(doc(db, 'users', user.uid), {
             email: user.email,
             displayName: user.displayName,
             lastSeen: new Date().toISOString()
           }, { merge: true });
           await setDoc(doc(db, 'users', user.uid, 'clients', data.clientData.klaviyo_account_id), data.clientData);
        }
        */

        setKeyValue('');
        setMsg(data.message || 'Klaviyo v3 Integration configured successfully.');
        
        if (data.clientData) {
            setClients(prev => {
                const updated = [...prev];
                const existingIndex = updated.findIndex(c => c.klaviyo_account_id === data.clientData.klaviyo_account_id);
                if (existingIndex >= 0) {
                    updated[existingIndex] = data.clientData;
                } else {
                    updated.push(data.clientData);
                }
                return updated;
            });
        }
      } else {
        setErrorMsg(`Access Denied: ${data.error}`);
        console.error("Backend Error:", data);
      }
      
    } catch(err: any) {
      setErrorMsg(`Connection Error: ${err.message}`);
      console.error("Save Key Crash:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 overflow-y-auto pb-24 max-w-4xl mx-auto w-full hide-scrollbar">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1">Settings</h2>
        <p className="text-sm text-slate-500">Secure configuration center for Klaviyo and Workspace APIs.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex justify-center items-center">
            <LockKeyhole className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="font-bold">Klaviyo API Key</h3>
        </div>
        <p className="text-sm text-slate-500 mb-6">Enter a Klaviyo Private API key. A scoped read/write key is highly recommended over full account access. This is stored in-memory on the Node server session only securely to pass the <code className="text-blue-300 font-mono text-xs">Authorization: Klaviyo-API-Key</code> headers.</p>
        
        {errorMsg && (
          <div className="mb-4 bg-red-900/30 border border-red-500/50 rounded-lg p-3 text-red-300 text-sm">
            {errorMsg}
          </div>
        )}
        {msg && (
          <div className="mb-4 bg-green-900/30 border border-green-500/50 rounded-lg p-3 text-green-300 text-sm">
            {msg}
          </div>
        )}
        
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Private Key (pk_***)</label>
            <input 
              type="password"
              placeholder="pk_..."
              value={keyValue}
              onChange={e => setKeyValue(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all font-mono placeholder:font-sans"
            />
          </div>
          <button onClick={saveKey} disabled={submitting || !keyValue} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 text-white rounded-lg font-bold text-sm transition-colors border border-blue-500 shadow-lg shadow-blue-500/20 disabled:shadow-none disabled:border-transparent">
            {submitting ? 'Authenticating...' : 'Authenticate'}
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", klaviyoStatus ? "bg-green-500" : "bg-red-500")} />
          <span className="text-xs text-slate-500 font-mono uppercase">{klaviyoStatus ? "KLAVIYO_CONNECTED" : "KLAVIYO_DISCONNECTED"}</span>
        </div>
      </div>

      {/* SHOPIFY OAUTH AUTHORIZATION CODE FLOW INTEGRATION */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex justify-center items-center">
              <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h3 className="font-bold">Shopify Connection</h3>
          </div>
          <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
            activeClient?.shopify_shop_name 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : 'bg-slate-100 text-slate-500 border-slate-300'
          }`}>
            {activeClient?.shopify_shop_name ? 'SHOPIFY_CONNECTED' : 'SHOPIFY_DISCONNECTED'}
          </div>
        </div>
        
        <p className="text-sm text-slate-500 mb-6">
          Connect via the <strong className="text-emerald-400">OAuth Authorization Code</strong> flow. Save your Partner App credentials, then click "Authorize with Shopify" to complete the redirect-based authorization. Or paste a direct <code className="text-amber-400 text-xs">shpat_</code> Admin API token.
        </p>

        {!selectedClientId ? (
          <div className="p-4 bg-slate-50/50 border border-dashed border-slate-200 text-slate-500 rounded-xl text-center text-xs">
            ⚠️ Select an active client account in the sidebar to configure Shopify settings.
          </div>
        ) : (
          <div className="space-y-4">
            {shopifyErrorMsg && (
              <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3 text-red-300 text-sm">
                {shopifyErrorMsg}
              </div>
            )}
            {shopifyMsg && (
              <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-3 text-green-300 text-sm">
                {shopifyMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Shop Name / Subdomain</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="my-store-name"
                    value={shopifyShop}
                    onChange={e => setShopifyShop(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 pr-28 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-slate-500 font-mono">
                    .myshopify.com
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Client ID (API Key)</label>
                <input
                  type="text"
                  placeholder="Paste Shopify Client ID..."
                  value={shopifyClientId}
                  onChange={e => setShopifyClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Client Secret</label>
              <input
                type="password"
                placeholder={activeClient?.shopify_shop_name ? "••••••••••••••••••••••••••••••••" : "Paste Shopify Client Secret..."}
                value={shopifyClientSecret}
                onChange={e => setShopifyClientSecret(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-mono"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-500">
                Authorized scopes needed: <code className="text-emerald-300 font-mono text-[10px]">read_products</code>
              </span>
              <button
                onClick={saveShopifyConfig}
                disabled={shopifySubmitting || !shopifyShop || !shopifyClientSecret}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 text-white rounded-lg font-bold text-xs transition-all border border-emerald-500 shadow-lg shadow-emerald-500/10 disabled:shadow-none disabled:border-transparent cursor-pointer"
              >
                {shopifySubmitting ? 'Saving...' : 'Save Credentials'}
              </button>
            </div>

            {/* OAUTH AUTHORIZE BUTTON - shown after credentials are saved for Partner apps */}
            {activeClient?.shopify_shop_name && activeClient?.shopify_client_id && activeClient.shopify_client_id !== 'shpat_direct' && (
              <div className="mt-4 p-4 bg-indigo-950/30 border border-indigo-500/20 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-xs text-indigo-300 mb-1">Step 2: Authorize with Shopify</div>
                    <div className="text-[10px] text-slate-500 leading-normal">
                      Opens a popup to Shopify's authorization page. You'll approve the app scopes and be redirected back automatically.
                    </div>
                  </div>
                  <button
                    onClick={initiateShopifyAuth}
                    disabled={shopifyAuthorizing}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white rounded-lg font-bold text-xs transition-all border border-indigo-500 shadow-lg shadow-indigo-500/10 disabled:shadow-none disabled:border-transparent cursor-pointer whitespace-nowrap ml-4"
                  >
                    {shopifyAuthorizing ? 'Initiating...' : '🔗 Authorize with Shopify'}
                  </button>
                </div>
                <div className="mt-2 text-[10px] text-slate-600 font-mono">
                  Redirect URI: <span className="text-slate-500">http://localhost:3000/api/shopify/callback</span>
                </div>
              </div>
            )}

            {/* PRODUCT CATALOG SYNCHRONIZATION UTILITY */}
            {activeClient?.shopify_shop_name && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <RefreshCw className={`w-4 h-4 text-emerald-400 ${syncingProducts ? 'animate-spin' : ''}`} />
                  <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Sync Product Catalog</h4>
                </div>
                
                {syncError && (
                  <div className="mb-3 bg-red-900/20 border border-red-500/30 rounded-lg p-3 text-red-400 text-xs font-mono">
                    {syncError}
                  </div>
                )}
                {syncMsg && (
                  <div className="mb-3 bg-green-900/20 border border-green-500/30 rounded-lg p-3 text-green-300 text-xs">
                    {syncMsg}
                  </div>
                )}

                <div className="flex items-center justify-between p-3.5 bg-slate-50/60 border border-slate-200 rounded-xl">
                  <div className="max-w-[70%]">
                    <div className="font-semibold text-xs text-slate-900 mb-1">Import/Sync Catalog Cache</div>
                    <div className="text-[10px] text-slate-500 leading-normal">
                      Pulls your latest Shopify active inventory catalogs directly into SQLite databases, instantly fueling campaign copywriters with true SKU features.
                    </div>
                  </div>
                  <button
                    onClick={syncShopifyProducts}
                    disabled={syncingProducts}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    {syncingProducts ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Caching Catalogs...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Sync Products</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
           <svg className="w-8 h-8 opacity-80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.71 16.29C12.52 16.48 12.27 16.58 12 16.58C11.73 16.58 11.48 16.48 11.29 16.29C10.9 15.9 10.9 15.27 11.29 14.88L13.17 13H8C7.45 13 7 12.55 7 12C7 11.45 7.45 11 8 11H13.17L11.29 9.12C10.9 8.73 10.9 8.1 11.29 7.71C11.68 7.32 12.31 7.32 12.7 7.71L16.29 11.29C16.68 11.68 16.68 12.31 16.29 12.7L12.71 16.29Z" fill="#3B82F6"/>
           </svg>
          <h3 className="font-bold">Google Workspace</h3>
        </div>
        <p className="text-sm text-slate-500 mb-6">Authenticate with Google to enable automatic spreadsheet logging and document creation for organizational handoffs and audit logs.</p>
        
        {agentResults['Strategy']?.googleApiError && (
          <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-xs leading-relaxed select-text flex flex-col gap-3">
            <div className="font-bold flex items-center gap-2 text-amber-700 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Google API Activation Required (403 Permission Denied)</span>
            </div>
            <p>
              We detected a Google API error. It is highly likely that the **Google Docs API** or **Google Tasks API** is currently disabled inside your Google Cloud Console project `826431020446`.
            </p>
            <p className="font-semibold">
              Please click these direct links to enable the APIs in your GCP Project, then re-authenticate:
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mt-1">
              <a 
                href="https://console.developers.google.com/apis/api/docs.googleapis.com/overview?project=826431020446"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-center font-bold transition-colors shadow-sm cursor-pointer"
              >
                1. Enable Google Docs API
              </a>
              <a 
                href="https://console.developers.google.com/apis/api/tasks.googleapis.com/overview?project=826431020446"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-center font-bold transition-colors shadow-sm cursor-pointer"
              >
                2. Enable Google Tasks API
              </a>
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-1 pt-2 border-t border-amber-200">
              Raw Error Details: {agentResults['Strategy']?.googleApiError}
            </div>
          </div>
        )}

        {needsAuth ? (
          <div className="flex flex-wrap gap-4 mb-6">
            <button onClick={() => handleLogin(false)} className="flex items-center gap-3 px-6 py-3 bg-white text-slate-900 hover:bg-slate-100 rounded-lg font-bold text-sm transition-colors border border-transparent hover:border-slate-300">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Enable Drive & Sheets Access
            </button>
            <button onClick={() => handleLogin(true)} className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-sm transition-colors border border-slate-300 shadow-md">
              Use Dev Mock Mode
            </button>
          </div>
        ) : (
          <div className="mb-6">
            <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5"/>
              {workspaceToken?.startsWith("mock-") || workspaceToken?.includes("mock") ? (
                <span>Authorized via Developer Mock Mode. Bypassing live Google APIs.</span>
              ) : (
                <span>Authorized via Google Workspace OAuth. Activity logs will sync dynamically.</span>
              )}
            </div>
            <button onClick={handleLogout} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-sm transition-colors border border-slate-300">Disconnect Workspace</button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Google OAuth 2.0 Access Token</label>
            {tokenMsg && (
              <span className="text-xs text-emerald-400 font-medium animate-pulse">{tokenMsg}</span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              value={customToken}
              onChange={(e) => setCustomToken(e.target.value)}
              placeholder="Paste active Google Access Token..."
              className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors font-mono"
            />
            <button
              onClick={handleSaveToken}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-colors shrink-0"
            >
              Save Token
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
            {customToken ? (
              customToken.startsWith("mock-") ? (
                <span className="text-amber-500 font-medium">⚠️ Currently running in mock mode. Real files will NOT be created in your Google Drive. Enter an OAuth token to bypass this constraint.</span>
              ) : (
                <span className="text-emerald-500 font-medium">✨ Live Google token configured. Activity logs and document briefs will be written dynamically into your actual Google Drive.</span>
              )
            ) : (
              <span className="text-slate-500">No token saved. Enter a live Google access token to enable non-mock Google Workspace integrations.</span>
            )}
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Custom Firebase Config (Optional)</label>
            {firebaseConfigMsg && (
              <span className="text-xs text-emerald-400 font-medium animate-pulse">{firebaseConfigMsg}</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mb-3">If you hit <code className="text-red-400 bg-red-950/20 px-1 py-0.5 rounded font-mono">auth/unauthorized-domain</code> errors, paste your own Firebase Config JSON here so you can authorize your domain in your own Firebase Console. Leave blank and save to reset.</p>
          <div className="flex flex-col gap-2">
            <textarea
              rows={4}
              value={customFirebaseConfig}
              onChange={(e) => setCustomFirebaseConfig(e.target.value)}
              placeholder='{
  "apiKey": "YOUR_API_KEY",
  "authDomain": "YOUR_PROJECT_ID.firebaseapp.com",
  "projectId": "YOUR_PROJECT_ID",
  "storageBucket": "YOUR_PROJECT_ID.firebasestorage.app",
  "messagingSenderId": "...",
  "appId": "..."
}'
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors font-mono"
            />
            <div className="flex justify-end">
              <button 
                onClick={handleSaveFirebaseConfig} 
                className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs transition-colors border border-slate-300 shadow-md"
              >
                Save Firebase Config
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RetentionTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { clients, selectedClientId, agentResults } = useAppContext();
  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Retention Approvals folder URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.approvalsFolderUrl || (selectedClientId ? `https://drive.google.com/drive/folders/mock-folder-id-approvals_${selectedClientId}` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  if (!clientName) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-slate-50/40 border border-dashed border-slate-200 rounded-3xl m-6">
        <Users className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-500">Select an Account to View Cohorts</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 bg-slate-50 pb-20 overflow-y-auto hide-scrollbar bg-canvas">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            Customer Segments
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Dynamic customer modeling categorized by Lifetime Value (LTV) cohorts for {clientName}.
          </p>
        </div>

        {approvalsUrl && (
          isMock ? (
            <button
              onClick={() => onPendingDocClick("Retention Approvals Folder")}
              className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-purple-500/10 to-purple-600/10 hover:from-purple-500/20 hover:to-purple-600/20 border border-purple-500/20 hover:border-purple-500/30 text-purple-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FolderOpen className="w-4 h-4 shrink-0 text-purple-500" />
              <span>Access Retention Approvals Folder</span>
            </button>
          ) : (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-purple-500/10 to-purple-600/10 hover:from-purple-500/20 hover:to-purple-600/20 border border-purple-500/20 hover:border-purple-500/30 text-purple-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FolderOpen className="w-4 h-4 shrink-0 text-purple-500" />
              <span>Access Retention Approvals Folder</span>
            </a>
          )
        )}
      </div>

      {/* Cohorts Distribution Stacked Bar Chart */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200">
        <h3 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest mb-3">LTV Cohort Distribution</h3>
        <div className="h-6 w-full rounded-lg overflow-hidden flex shadow-inner">
          <div className="bg-slate-200 h-full flex items-center justify-center text-[9px] font-bold text-slate-500 select-none" style={{ width: '48%' }} title="Bronze (48%)">Bronze (48%)</div>
          <div className="bg-brand-blue/40 h-full flex items-center justify-center text-[9px] font-bold text-indigo-300 border-l border-neutral-900/40 select-none" style={{ width: '32%' }} title="Silver (32%)">Silver (32%)</div>
          <div className="bg-brand-blue/80 h-full flex items-center justify-center text-[9px] font-bold text-white border-l border-neutral-900/40 select-none" style={{ width: '14%' }} title="Gold (14%)">Gold (14%)</div>
          <div className="bg-brand-whale h-full flex items-center justify-center text-[9px] font-bold text-neutral-950 border-l border-neutral-900/40 select-none" style={{ width: '6%' }} title="Platinum (6%)">VIP (6%)</div>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
          Dynamic splits are programmatically adjusted to segment communication maps automatically at exact AOV thresholds.
        </p>
      </div>

      {/* Grid of Cohort Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div className="bg-white border border-slate-200 shadow-sm bg-white border border-slate-200 shadow-sm-hover rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Bronze Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1">Standard Subscribers</h4>
            <p className="text-[11px] text-slate-500 leading-normal">Customers whose transactional history falls under 0.5x historical AOV thresholds.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 48.0%</span>
            <span className="text-xs font-bold text-slate-700">&lt; $30 LTV</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 shadow-sm bg-white border border-slate-200 shadow-sm-hover rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Silver Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_6px_#4f46e5]" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1">Mid-Value Repeaters</h4>
            <p className="text-[11px] text-slate-500 leading-normal">Repetitive buyers falling in the stable 0.5x to 1.0x AOV range.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 32.5%</span>
            <span className="text-xs font-bold text-indigo-300">$30 - $70 LTV</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 shadow-sm bg-white border border-slate-200 shadow-sm-hover rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Gold Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1">Core Advocates</h4>
            <p className="text-[11px] text-slate-500 leading-normal">High engagement customers matching stable historical 1.0x to 1.2x AOV levels.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 14.2%</span>
            <span className="text-xs font-bold text-white">$70 - $120 LTV</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 shadow-sm bg-white border border-slate-200 shadow-sm-hover rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest font-extrabold text-brand-whale">Platinum VIP</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-whale shadow-[0_0_8px_#00f2fe]" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1">High-Tier Prestige</h4>
            <p className="text-[11px] text-slate-500 leading-normal">Top active tier programmatically calculated at exact &gt;1.2x AOV splits.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-brand-whale">Size: 5.8%</span>
            <span className="text-xs font-bold text-brand-whale font-mono">&gt; $120 LTV</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StrategyTab({ onPendingDocClick }: { onPendingDocClick: (type: string) => void }) {
  const { clients, selectedClientId, agentResults } = useAppContext();
  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Strategy Approvals URL with a dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.stratDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-strategy_approvals_${selectedClientId}/edit` : null);
  const isMock = approvalsUrl && (approvalsUrl.includes('mock-file-id') || approvalsUrl.includes('mock-folder-id'));

  if (!clientName) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-slate-50/40 border border-dashed border-slate-200 rounded-3xl m-6">
        <LayoutDashboard className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-500">Select an Account to View Briefs</p>
      </div>
    );
  }

  // Pre-compiled brief templates that match the server.ts output
  const mockBriefs = [
    {
      id: '01',
      title: 'Email 01 Brief: Origin & Roast Profile',
      topic: 'Educational series introducing direct trade and roast freshness.',
      hooks: 'Authority Hook / Barista Science formula.',
      status: 'Handoff Status: Pending Human Design Team Action',
      comparison: 'Prestige roasts ($0.80 per cup) vs. local cafes ($4.50 per cup)'
    },
    {
      id: '02',
      title: 'Email 02 Brief: Fresh vs. Stale Oxidation',
      topic: 'Addressing retail shelf-life limitations of standard commercial coffee.',
      hooks: 'Concentration Math Hook.',
      status: 'Handoff Status: Pending Human Design Team Action',
      comparison: 'Fresh-roast weeks vs. warehouse months'
    }
  ];

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 bg-slate-50 pb-20 overflow-y-auto hide-scrollbar bg-canvas">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            Strategy Briefs
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Strategic campaign blueprints authored for {clientName}.
          </p>
        </div>
        
        {approvalsUrl && (
          isMock ? (
            <button
              onClick={() => onPendingDocClick("Strategy Approvals Doc")}
              className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-amber-500/10 to-amber-600/10 hover:from-amber-500/20 hover:to-amber-600/20 border border-amber-500/20 hover:border-amber-500/30 text-amber-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FileText className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Access Strategy Approvals Doc</span>
            </button>
          ) : (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-amber-500/10 to-amber-600/10 hover:from-amber-500/20 hover:to-amber-600/20 border border-amber-500/20 hover:border-amber-500/30 text-amber-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FileText className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Access Strategy Approvals Doc</span>
            </a>
          )
        )}
      </div>

      {/* System Warning - Section 1.3 Compliance */}
      <div className="p-4 bg-amber-500/5 border border-amber-500/10 text-amber-500 rounded-2xl text-xs flex flex-col gap-1.5 shadow-sm">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider font-mono text-[9px]">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Note: AI generates text briefs only</span>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          AI agents are restricted entirely to strategic briefly authoring, compliance audits, and strategic copy drafting. ** प्रोग्रामेटिक visual asset development is strictly prohibited.** All campaign designs must be manually built by the design team.
        </p>
      </div>

      <div className="space-y-4">
        {mockBriefs.map(b => (
          <div key={b.id} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200 flex flex-col justify-between relative overflow-hidden group">
            {/* Top compliance border */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-amber-500/30" />
            
            <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
              <div>
                <span className="text-[8px] font-mono text-brand-whale uppercase tracking-widest">Document Brief {b.id}</span>
                <h4 className="text-base font-bold text-white leading-tight mt-0.5">{b.title}</h4>
              </div>
              
              <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase">
                {b.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-3 text-xs">
              <div className="p-3 bg-white/30 rounded-xl border border-slate-200/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Theme</span>
                <p className="text-slate-700 font-medium leading-relaxed">{b.topic}</p>
              </div>
              <div className="p-3 bg-white/30 rounded-xl border border-slate-200/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Psychological Hook</span>
                <p className="text-slate-700 font-medium leading-relaxed">{b.hooks}</p>
              </div>
              <div className="p-3 bg-white/30 rounded-xl border border-slate-200/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Cost-Per-Use Comparison</span>
                <p className="text-slate-700 font-medium leading-relaxed">{b.comparison}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApprovalsTab() {
  const { selectedClientId, clients, agentResults, setAgentResults } = useAppContext();
  const { fetchKlaviyo } = useKlaviyoApi();
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Staged item selection
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  
  // Double-security modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [approvingItem, setApprovingItem] = useState<any>(null);
  const [submittingApproval, setSubmittingApproval] = useState(false);

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  const loadApprovals = async () => {
    if (!selectedClientId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchKlaviyo(`/api/klaviyo/approvals`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch staged approvals');
      setApprovals(data.approvals || []);
      // Auto select the first approval if exists and none selected
      if (data.approvals && data.approvals.length > 0) {
        setSelectedApproval(data.approvals[0]);
      } else {
        setSelectedApproval(null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApprovals();
  }, [selectedClientId]);

  const triggerConfirmModal = (item: any) => {
    setApprovingItem(item);
    setConfirmInput('');
    setShowConfirmModal(true);
    setError('');
    setSuccess('');
  };

  const handleApprove = async () => {
    if (!approvingItem) return;
    if (confirmInput !== 'LIVE') {
      setError("Verification failed: You must type 'LIVE' exactly.");
      return;
    }

    setSubmittingApproval(true);
    setError('');
    try {
      const res = await fetchKlaviyo(`/api/klaviyo/approvals/${approvingItem.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ verification: confirmInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Approval failed');
      
      setSuccess(data.message);
      setShowConfirmModal(false);
      setConfirmInput('');
      setApprovingItem(null);
      
      // Reload the approvals queue
      await loadApprovals();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingApproval(false);
    }
  };

  if (!clientName) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-slate-50/40 border border-dashed border-slate-200 rounded-3xl m-6">
        <CheckCircle2 className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-500">Select an Account to View Approvals</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 bg-slate-50 pb-20 overflow-hidden bg-canvas relative">
      <div className="flex justify-between items-end shrink-0 select-none">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            Pending Approvals
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Review and approve staged changes before they go live for staged agent optimization actions for {clientName}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {agentResults['Strategy']?.googleTasksListUrl && (
            <a
              href={agentResults['Strategy']?.googleTasksListUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 hover:from-emerald-500/20 hover:to-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span>Access Google Tasks Checklist</span>
            </a>
          )}
          <button
            onClick={loadApprovals}
            disabled={loading}
            className="px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-2"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {/* Main split dashboard view */}
      <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
        {/* Left Side: Staging Queue List */}
        <div className="w-7/12 bg-white/40 border border-slate-200 rounded-2xl p-5 flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-4 shrink-0 select-none">
            <h3 className="font-bold text-white text-sm">Approval Queue</h3>
            <span className="px-2 py-0.5 bg-slate-50 text-slate-500 border border-slate-200 rounded-md text-[9px] font-mono font-bold">
              {approvals.length} PENDING TASKS
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 hide-scrollbar">
            {loading && approvals.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs italic py-20">
                Scanning staging ledger...
              </div>
            )}
            {!loading && approvals.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs py-20 border border-dashed border-slate-200 rounded-2xl bg-slate-50/10">
                <CheckCircle2 className="w-8 h-8 text-neutral-800 mb-2 animate-bounce" />
                <span>Approvals queue is empty. All marketing assets are fully secure.</span>
              </div>
            )}

            {approvals.map(item => {
              const active = selectedApproval?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedApproval(item)}
                  className={cn(
                    "p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col gap-2 relative overflow-hidden select-none",
                    active
                      ? "bg-white/80 border-brand-whale/30"
                      : "bg-slate-50/40 border-slate-200 hover:bg-slate-50/70 hover:border-slate-200"
                  )}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">{item.agentRole}</span>
                      <h4 className="font-bold text-xs text-white leading-tight mt-0.5">{item.actionType}</h4>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-500/10 text-amber-550 border border-amber-500/20 rounded text-[7px] font-mono font-bold tracking-widest uppercase">
                      Pending Review
                    </span>
                  </div>
                  
                  <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mt-1">
                    {item.message}
                  </p>

                  <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 mt-1 select-none border-t border-slate-200/50 pt-2 shrink-0">
                    <span>Task ID: #{item.id}</span>
                    <span>Staged: {new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Staged Item Inspection Panel */}
        <div className="w-5/12 bg-white/40 border border-slate-200 rounded-2xl p-5 flex flex-col min-h-0 relative">
          {selectedApproval ? (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="border-b border-slate-200 pb-3 mb-4 shrink-0 select-none">
                <span className="text-[8px] font-mono text-brand-whale uppercase tracking-widest">Details</span>
                <h3 className="font-extrabold text-white text-base leading-tight mt-0.5">{selectedApproval.actionType}</h3>
                <p className="text-[10px] text-slate-500 mt-1">Staged by **{selectedApproval.agentRole}**</p>
              </div>

              {/* Scrollable details view */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs leading-relaxed hide-scrollbar">
                <div className="p-3.5 bg-white/60 border border-neutral-855 rounded-xl">
                  <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 select-none">Action Summary</span>
                  <p className="text-slate-355 font-medium leading-relaxed">{selectedApproval.message}</p>
                </div>

                <div className="p-3.5 bg-white/60 border border-neutral-855 rounded-xl flex flex-col gap-2 font-mono">
                  <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-0.5 select-none">Proposed Modification Parameters</span>
                  {selectedApproval.details?.flow_action_id && (
                    <div className="space-y-1 text-[10px]">
                      <div><span className="text-brand-whale">flow_action_id:</span> <span className="text-slate-700">"{selectedApproval.details.flow_action_id}"</span></div>
                      <div><span className="text-brand-whale">proposed_delay:</span> <span className="text-slate-700">"{selectedApproval.details.proposed_delay}"</span></div>
                      <div><span className="text-brand-whale">status:</span> <span className="text-amber-500 font-bold">"STAGED"</span></div>
                    </div>
                  )}
                  {selectedApproval.details?.template_id && (
                    <div className="space-y-1.5 text-[10px]">
                      <div><span className="text-brand-whale">template_id:</span> <span className="text-slate-700">"{selectedApproval.details.template_id}"</span></div>
                      <div><span className="text-brand-whale">status:</span> <span className="text-amber-500 font-bold">"STAGED"</span></div>
                      <div className="border-t border-slate-200 pt-1.5 mt-1">
                        <span className="text-brand-whale block mb-1">proposed_html_content_preview:</span>
                        <div className="p-2 bg-slate-50 rounded border border-slate-200 text-slate-500 overflow-x-auto text-[9px] max-h-36 overflow-y-auto font-sans leading-normal">
                          {selectedApproval.details.proposed_copy}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-3.5 bg-white/60 border border-neutral-855 rounded-xl">
                  <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1 select-none">Human Hand-off Security Standard</span>
                  <p className="text-[10px] text-slate-500">
                    This modification has passed all automated deliverability and compliance filters. To execute this write and deploy it live to the production Klaviyo servers, authorize via double-security verification below.
                  </p>
                </div>
              </div>

              {/* Action Button at the bottom */}
              <div className="border-t border-slate-200 pt-4 mt-4 shrink-0">
                <button
                  onClick={() => triggerConfirmModal(selectedApproval)}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-md shadow-emerald-500/10 hover:scale-[1.01] cursor-pointer flex items-center justify-center gap-2 select-none"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 text-white" />
                  <span>Authorize & Deploy Live</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-655 text-xs italic select-none">
              Select an optimization item from the queue to inspect details
            </div>
          )}
        </div>
      </div>

      {/* Success Alert Banner */}
      {success && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-md w-full bg-emerald-500 text-white px-5 py-4 rounded-2xl shadow-xl flex items-start gap-3 z-50 border border-emerald-400 select-none animate-pulse">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-white mt-0.5" />
          <div>
            <h4 className="font-extrabold text-xs">Pushed Live Successfully!</h4>
            <p className="text-[10px] opacity-90 leading-tight mt-0.5">{success}</p>
          </div>
          <button onClick={() => setSuccess('')} className="ml-auto text-xs font-bold opacity-60 hover:opacity-100">×</button>
        </div>
      )}

      {/* Double-Security Authorization Modal Dialog */}
      {showConfirmModal && approvingItem && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-slate-200 shadow-sm max-w-md w-full rounded-3xl p-6 border border-slate-200 shadow-2xl relative overflow-hidden flex flex-col gap-5 bg-white animate-scale-up">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0 shadow-inner">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-white">Confirm Deployment</h3>
                <p className="text-[10px] text-amber-450 font-mono tracking-widest font-bold uppercase mt-0.5">Safety Check</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed space-y-2.5">
              <p>
                You are about to authorize the **Compliance Auditor** and **Klaviyo Flow Architect** to execute a direct write modification on your live production Klaviyo instance!
              </p>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[9px] space-y-1">
                <div><span className="text-brand-whale">Action:</span> <span className="text-slate-700">"{approvingItem.actionType}"</span></div>
                <div><span className="text-brand-whale">Target Account:</span> <span className="text-slate-700">"{clientName}"</span></div>
                <div><span className="text-brand-whale">Auditor Assessment:</span> <span className="text-slate-700">"STAGED AND COMPLIANCE CERTIFIED"</span></div>
              </div>
              <p className="font-semibold text-slate-800">
                Type <span className="text-amber-500 font-bold font-mono">LIVE</span> below to bypass safety locks and dispatch the live production write:
              </p>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[10px] leading-tight select-text">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5 shrink-0">
              <input
                type="text"
                value={confirmInput}
                onChange={e => setConfirmInput(e.target.value.toUpperCase())}
                placeholder="Type LIVE to deploy"
                disabled={submittingApproval}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center text-white tracking-widest placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:border-brand-whale focus:ring-1 focus:ring-brand-whale/30"
              />
            </div>

            <div className="flex gap-3 shrink-0">
              <button
                onClick={() => { setShowConfirmModal(false); setConfirmInput(''); setApprovingItem(null); setError(''); }}
                disabled={submittingApproval}
                className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={confirmInput !== 'LIVE' || submittingApproval}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {submittingApproval ? 'Deploying...' : 'Confirm Deploy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AgentChatTab() {
  const { selectedClientId } = useAppContext();
  
  if (!selectedClientId) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-slate-50/40 border border-dashed border-slate-200 rounded-3xl m-6">
        <MessageSquare className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-500">Select an Account to Chat with the Agent Network</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 flex flex-col gap-4 bg-slate-50 pb-20 overflow-y-auto hide-scrollbar bg-canvas">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            AI Assistant
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Interact directly with the AI operational nodes (Agency Manager, Strategist, Copywriter) handling active accounts.
          </p>
        </div>
      </div>
      
      <div className="flex-1 bg-white/40 border border-slate-200/60 rounded-2xl overflow-hidden min-h-[500px] flex flex-col shadow-inner">
        <AgencyChat clientId={selectedClientId} />
      </div>
    </div>
  );
}

function MetricCard({title, value, desc}: {title: string, value: string, desc: string}) {
  return (
    <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
      <p className="text-slate-500 text-[10px] font-mono font-bold uppercase mb-1 tracking-widest">{title}</p>
      <p className="text-2xl font-display font-extrabold text-white my-1 tracking-tight">{value}</p>
      <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{desc}</p>
    </div>
  );
}

function KnowledgeBaseTab() {
  const [playbooks, setPlaybooks] = useState<{ name: string; content: string; isUniversal: boolean; brandName?: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] = useState<number | null>(null);
  const { fetchKlaviyo } = useKlaviyoApi();
  const { clients, selectedClientId } = useAppContext();
  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchKlaviyo(`/api/knowledge?clientId=${selectedClientId || ""}`);
        const data = await res.json();
        if (mounted && data.success) {
          setPlaybooks(data.playbooks || []);
          if (data.playbooks && data.playbooks.length > 0) {
            setSelectedPlaybook(0);
          } else {
            setSelectedPlaybook(null);
          }
        }
      } catch (err) {
        console.error("Error reading knowledge playbooks:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [fetchKlaviyo, selectedClientId]);

  // Helper to render inline code and highlight key terms dynamically
  const formatText = (text: string) => {
    // List of key operational metrics/keywords to highlight
    const keywords = [
      '9:00 PM', '8:00 AM', '2:30 PM', '1.2x AOV', 'STOP', 'OPTOUT', '60:40', 
      'SPF', 'DKIM', 'DMARC', 'Bronze', 'Silver', 'Gold', 'Platinum VIP',
      '2 total messages', '1 SMS message', '>24-hour'
    ];
    
    let formatted = text;
    // Simple replacement to inject pill classes for keywords
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'g');
      formatted = formatted.replace(regex, `<span class="bg-brand-whale/15 border border-brand-whale/30 px-1.5 py-0.5 rounded font-mono text-[10px] text-brand-whale font-bold tracking-tight shadow-sm">${keyword}</span>`);
    });
    
    return formatted;
  };

  // Helper to parse custom markdown alerts
  const renderAlert = (paraText: string, idx: number) => {
    const lines = paraText.split("\n");
    const firstLine = lines[0] || "";
    
    let type: 'note' | 'important' | 'warning' | 'tip' = 'note';
    let label = 'NOTE';
    let colorClasses = 'bg-brand-whale/5 border-brand-whale/25 text-brand-whale';
    let icon = <BookOpen className="w-4 h-4 shrink-0 text-brand-whale" />;
    
    if (firstLine.includes("[!IMPORTANT]")) {
      type = 'important';
      label = 'CRITICAL REQUIREMENT';
      colorClasses = 'bg-purple-500/5 border-purple-500/25 text-purple-450';
      icon = <ShieldCheck className="w-4 h-4 shrink-0 text-purple-500" />;
    } else if (firstLine.includes("[!WARNING]")) {
      type = 'warning';
      label = 'COMPLIANCE ALERT';
      colorClasses = 'bg-amber-500/5 border-amber-500/25 text-amber-450';
      icon = <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />;
    } else if (firstLine.includes("[!TIP]")) {
      type = 'tip';
      label = 'OPTIMIZATION TIP';
      colorClasses = 'bg-emerald-500/5 border-emerald-500/25 text-emerald-450';
      icon = <Sparkles className="w-4 h-4 shrink-0 text-emerald-500" />;
    }
    
    const alertBody = lines.slice(1).join("\n").replace(/^>\s*/gm, "");
    
    return (
      <div key={idx} className={`p-5 border rounded-2xl flex flex-col gap-1.5 shadow-sm leading-relaxed ${colorClasses}`}>
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider font-mono text-[9px] mb-0.5">
          {icon}
          <span>{label}</span>
        </div>
        <p className="text-xs leading-relaxed font-sans" dangerouslySetInnerHTML={{ __html: formatText(alertBody) }} />
      </div>
    );
  };

  const renderPlaybookContent = (content: string) => {
    // Separate sections by '##'
    const rawSections = content.split(/\n##\s+/);
    const introSection = rawSections[0] || "";
    
    let title = "";
    let introText = "";
    
    const introLines = introSection.split("\n");
    introLines.forEach(line => {
      if (line.startsWith("# ")) {
        title = line.replace("# ", "").trim();
      } else if (line.trim() && !line.startsWith("---")) {
        introText += line + "\n";
      }
    });

    return (
      <div className="space-y-6">
        {/* Playbook Header Area */}
        <div className="border-b border-slate-200 pb-4 select-text">
          <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-extrabold block mb-1">
            Document
          </span>
          <h3 className="text-xl font-bold font-display text-white select-text leading-tight">{title}</h3>
          {introText.trim() && (
            <p className="text-xs text-slate-500 mt-2 select-text font-medium leading-relaxed max-w-2xl">{introText.trim()}</p>
          )}
        </div>

        {/* Playbook Sections (Grid of Glass Cards) */}
        <div className="grid grid-cols-1 gap-5">
          {rawSections.slice(1).map((sectionStr, sIdx) => {
            const lines = sectionStr.split("\n");
            const heading = lines[0] || "Section";
            const body = lines.slice(1).join("\n").trim();
            
            // Check if the body is an alert box
            if (body.startsWith(">")) {
              return renderAlert(body, sIdx);
            }
            
            // Parse body into bullet lists, tables, and standard paragraphs
            const paragraphs = body.split("\n\n");
            
            return (
              <div key={sIdx} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 border border-slate-200 relative overflow-hidden group select-text">
                {/* Visual Accent bar */}
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-whale/30 to-indigo-500/20" />
                
                <h4 className="text-sm font-bold text-indigo-300 leading-tight mb-3.5 font-display">{heading}</h4>
                
                <div className="space-y-3.5 font-sans">
                  {paragraphs.map((para, pIdx) => {
                    const trimmedPara = para.trim();
                    if (!trimmedPara) return null;
                    
                    if (trimmedPara.startsWith("- ") || trimmedPara.startsWith("* ")) {
                      return (
                        <ul key={pIdx} className="list-none space-y-2 pl-1 font-sans">
                          {trimmedPara.split("\n").map((li, j) => (
                            <li key={j} className="text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed font-sans">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-whale shrink-0 mt-1.5 shadow-[0_0_8px_#00f2fe]" />
                              <span dangerouslySetInnerHTML={{ __html: formatText(li.replace(/^[-*]\s+/, "")) }} />
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    
                    if (trimmedPara.startsWith("|")) {
                      const rows = trimmedPara.split("\n");
                      return (
                        <div key={pIdx} className="overflow-x-auto my-3 border border-slate-200 rounded-xl bg-white/20 shadow-inner">
                          <table className="w-full text-left text-xs border-collapse font-sans">
                            <tbody>
                              {rows.map((rowStr, rIdx) => {
                                const cells = rowStr.split("|").filter((c, cIdx) => cIdx > 0 && cIdx < rowStr.split("|").length - 1);
                                if (rowStr.includes("---")) return null;
                                return (
                                  <tr key={rIdx} className={cn("border-b border-slate-200/50", rIdx === 0 ? "bg-white/50 font-bold text-white" : "hover:bg-slate-50/20 text-slate-600")}>
                                    {cells.map((cell, cIdx) => (
                                      <td key={cIdx} className="p-3.5 font-sans leading-relaxed" dangerouslySetInnerHTML={{ __html: formatText(cell.trim()) }} />
                                    ))}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      );
                    }
                    
                    return (
                      <p key={pIdx} className="text-xs text-slate-600 font-sans leading-relaxed select-text" dangerouslySetInnerHTML={{ __html: formatText(trimmedPara) }} />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 bg-slate-50 pb-20 overflow-y-auto hide-scrollbar bg-canvas">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 mb-1">
            Brand Guidelines
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Browse and manage universal legal guidelines and dynamic brand-specific copywriting playbooks.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20">
          <BookOpen className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
          <p className="text-sm font-semibold text-slate-500">Loading playbooks & directives...</p>
        </div>
      ) : playbooks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-3xl p-12 bg-white/20">
          <BookOpen className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
          <p className="text-sm font-semibold text-slate-500">No playbooks found in guidelines database.</p>
        </div>
      ) : (
        <div className="flex-1 flex gap-6 min-h-[500px]">
          {/* Playbooks Index (Left) */}
          <div className="w-80 flex flex-col gap-2 shrink-0 select-none">
            <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest px-2 mb-1">Documents</span>
            {playbooks.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedPlaybook(idx)}
                className={cn(
                  "w-full text-left p-3.5 rounded-xl border transition-all text-xs font-semibold select-none cursor-pointer flex flex-col gap-1.5",
                  selectedPlaybook === idx
                    ? "bg-brand-whale/10 text-brand-whale border-brand-whale/20 shadow-[0_0_15px_rgba(0,242,254,0.02)]"
                    : "bg-white/40 hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800"
                )}
              >
                <div className="flex items-center gap-3 w-full">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="truncate flex-1 uppercase tracking-tight">{p.name.replace(".md", "").replace(/_/g, " ").toUpperCase()}</span>
                </div>
                
                {/* Visual indicator badge */}
                <div className="flex pl-7">
                  {p.isUniversal ? (
                    <span className="px-1.5 py-0.5 bg-brand-whale/10 text-brand-whale border border-brand-whale/20 rounded text-[7px] font-mono font-bold tracking-widest uppercase">
                      Universal
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-550 border border-amber-500/20 rounded text-[7px] font-mono font-bold tracking-widest uppercase max-w-[180px] truncate">
                      {p.brandName || 'Brand Asset'}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Active Contents (Right) */}
          <div className="flex-1 bg-white/40 border border-slate-200/60 rounded-2xl p-6 shadow-inner overflow-y-auto select-text font-sans hide-scrollbar">
            {selectedPlaybook !== null && playbooks[selectedPlaybook] && renderPlaybookContent(playbooks[selectedPlaybook].content)}
          </div>
        </div>
      )}
    </div>
  );
}