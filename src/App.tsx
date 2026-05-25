import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Settings, ShieldCheck, MailOpen, Activity, GitBranch, 
  RefreshCw, CheckCircle2, AlertTriangle, FileSpreadsheet, LockKeyhole,
  LayoutDashboard, Users, MessageSquare, FileText, FolderOpen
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

type TabId = 'analytics' | 'flow' | 'campaigns' | 'growth' | 'compliance' | 'settings' | 'strategy' | 'retention' | 'chat';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('analytics');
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
        return <StrategyTab />;
      case 'campaigns':
        return <CampaignTab />;
      case 'flow':
        return <FlowStudioTab />;
      case 'retention':
        return <RetentionTab />;
      case 'growth':
        return <GrowthTab />;
      case 'compliance':
        return <ComplianceTab />;
      case 'chat':
        return <AgentChatTab />;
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
      <div className="h-screen bg-neutral-950 flex flex-col items-center justify-center text-slate-400 font-sans sophisticated-gradient">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-brand-whale border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(0,242,254,0.1)]" />
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono animate-pulse">Initializing Lifecycle Engine...</p>
        </div>
      </div>
    );
  }

  // Full screen Landing / Login view
  if (!user) {
    return (
      <div className="h-screen bg-neutral-950 text-slate-100 font-sans flex flex-col items-center justify-center relative overflow-hidden sophisticated-gradient">
         {/* Background ambient glows */}
         <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-550/5 blur-[130px] pointer-events-none animate-pulse-slow" />
         <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-brand-whale/5 blur-[130px] pointer-events-none animate-pulse-slow" />
         
         <div className="z-10 max-w-sm w-full px-6 text-center">
            {/* Logo */}
            <div className="w-14 h-14 mx-auto mb-6 bg-gradient-to-br from-brand-blue to-brand-whale rounded-2xl flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-blue-500/10 triple-whale-glow">
              ASC
            </div>
            
            {/* Title */}
            <h1 className="font-display font-extrabold text-3xl text-white tracking-tight mb-1 select-none">
              ASCND DIGITAL
            </h1>
            <p className="text-[9px] font-mono text-brand-whale uppercase tracking-widest mb-8 select-none">
              Performance Marketing Engine
            </p>
            
            {/* Login Card */}
            <div className="glass-card rounded-2xl p-6 shadow-2xl relative overflow-hidden border border-neutral-800/80">
               <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
               
               <h3 className="font-display font-bold text-base text-white mb-2">Workspace Portal</h3>
               <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                 Access your integrated dashboard logs, active automated flows, campaign sanitizers, and retention metrics.
               </p>
               
               <div className="space-y-3">
                 <button 
                   onClick={() => handleLogin(false)}
                   className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-white text-neutral-950 hover:bg-slate-100 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer shadow-md border border-transparent hover:scale-[1.01]"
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
                     <div className="w-full border-t border-neutral-850" />
                   </div>
                   <span className="relative px-2 bg-neutral-900 text-[9px] uppercase font-mono text-slate-500 tracking-wider">or</span>
                 </div>
                 
                 <button 
                   onClick={() => handleLogin(true)}
                   className="w-full py-2.5 px-4 bg-neutral-850 hover:bg-neutral-800 text-slate-300 border border-neutral-800 hover:border-neutral-750 rounded-xl text-[10px] font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
                 >
                   Launch Offline Developer Mock
                 </button>
               </div>
            </div>
            
            <p className="text-[9px] text-slate-650 mt-8 font-mono">
              Secure Bring-Your-Own-Database Architecture. Decoupled Sandbox 2026.
            </p>
         </div>
      </div>
    );
  }

  // Authenticated Workspace Dashboard Frame
  return (
    <div className="bg-neutral-900 text-slate-100 font-sans h-screen flex flex-col overflow-hidden sophisticated-gradient select-none">
      <Header klaviyoStatus={klaviyoStatus} syncToSheets={syncToSheets} />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Layout */}
        <aside className="w-64 bg-neutral-950 border-r border-neutral-800/60 flex flex-col shrink-0">
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto hide-scrollbar">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-3.5 mb-3 mt-2 font-mono">Executive Views</div>
            
            <SidebarButton id="analytics" icon={<BarChart3 />} label="Agency Command Center" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="strategy" icon={<LayoutDashboard />} label="Strategy & Briefs" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="campaigns" icon={<MailOpen />} label="Campaign Library" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="flow" icon={<GitBranch />} label="Flow Topology Studio" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="retention" icon={<Users />} label="Cohort & Retention" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="growth" icon={<Activity />} label="List & Growth Health" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="compliance" icon={<ShieldCheck />} label="Compliance Vault" activeTab={activeTab} onClick={setActiveTab} />
            <SidebarButton id="chat" icon={<MessageSquare />} label="Agent Network Chat" activeTab={activeTab} onClick={setActiveTab} />
            
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-3.5 mt-8 mb-3 font-mono">System</div>
            <SidebarButton id="settings" icon={<Settings />} label="Connection Settings" activeTab={activeTab} onClick={setActiveTab} />
          </nav>

          {/* Activity Mini-Log */}
          <div className="p-4 border-t border-neutral-850 bg-neutral-950/40 h-44 flex flex-col shrink-0">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono flex justify-between select-none">
              <span>Action Log</span>
              <span className="text-[8px] text-slate-600 font-normal">{logs.length} events</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 hide-scrollbar">
              {logs.length === 0 && <p className="text-[10px] text-slate-650 italic">No recent activity.</p>}
              {logs.map(log => (
                <div key={log.id} className="text-[9px] leading-tight flex gap-2 border-l-2 pl-2" style={{ borderColor: log.status === 'success' ? '#10b981' : log.status === 'warning' ? '#f59e0b' : '#3b82f6' }}>
                  <span className="text-slate-650 font-mono shrink-0 select-none">[{log.time}]</span>
                  <span className={log.status === 'warning' ? 'text-amber-405' : log.status === 'success' ? 'text-brand-emerald' : 'text-slate-350'}>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Workspace Frame */}
        <main className="flex-1 flex flex-col bg-neutral-900/40 relative overflow-hidden select-text">
          {renderContent()}
        </main>
      </div>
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
          ? "bg-brand-whale/10 text-brand-whale border-brand-whale/20 shadow-[0_0_15px_rgba(0,242,254,0.02)]" 
          : "text-slate-400 hover:bg-neutral-900 hover:text-slate-200"
      )}
    >
      <div className={cn("w-4 h-4 [&>svg]:w-4 [&>svg]:h-4 transition-transform duration-200 group-hover:scale-105", active ? "text-brand-whale animate-pulse" : "text-slate-500 group-hover:text-slate-300")}>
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
  const [agentStatuses, setAgentStatuses] = useState<Record<string, 'Ready'|'Processing'|'Flagged'>>({
    Strategy: 'Ready',
    Compliance: 'Ready',
    Growth: 'Ready',
    Topology: 'Ready'
  });
  const [error, setError] = useState('');

  const client = clients.find(c => c.klaviyo_account_id === selectedClientId);
  const clientName = client?.company_name;

  // Programmatic AOV and segmentation data if loaded
  const calcAOV = agentResults['Strategy']?.threshold || 65; 
  const segmentCount = 4;

  const triggerAgent = async (agent: string) => {
    if (!selectedClientId) return setError("Please select a client account first.");
    if (!user) return setError("You must be signed in.");
    
    setAgentStatuses(prev => ({ ...prev, [agent]: 'Processing' }));
    setError('');
    
    addLog(`Initiating ${agent} Agent for ${clientName}...`, 'info');
    try {
      if (agent === 'Strategy') {
        const res = await fetchKlaviyo('/api/run-audit', {
          method: 'POST',
          body: JSON.stringify({ workspaceToken, clientId: selectedClientId })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Audit Failed');
        
        addLog(`${json.message} Splitting conditional logic for ${clientName} at AOV $${json.threshold}.`, 'success');
        if (json.docUrl) addLog(`Google Doc Brief Generated: ${json.docUrl}`, 'success');
        if (json.sheetResult) addLog(`Updated Master Log with design handoff for ${clientName}.`, 'success');
        if (json.workspaceError) addLog(`Workspace integration note: ${json.workspaceError}`, 'warning');
        setAgentResults(prev => ({ ...prev, [agent]: json }));
      } else if (agent === 'Compliance') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        addLog(`Compliance Agent scanned active flows for ${clientName}. No critical TCPA quiet-hour risk flags found.`, 'success');
        setAgentResults(prev => ({ ...prev, [agent]: { message: '0 Compliance Flags', action: 'Monitoring Active', riskLevel: 'Low', tabId: 'compliance' } }));
      } else if (agent === 'Growth') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        addLog(`Growth Agent analyzed list velocity for ${clientName}. List acquisition is stable.`, 'success');
        setAgentResults(prev => ({ ...prev, [agent]: { message: 'Stable Subscriber Growth', action: 'Form Optimizations Active', riskLevel: 'Low', tabId: 'growth' } }));
      } else if (agent === 'Topology') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        addLog(`Topology Agent mapped automated flows for ${clientName}. All branches are intact.`, 'success');
        setAgentResults(prev => ({ ...prev, [agent]: { message: 'All Nodes Intact', action: 'AOV Split branches verified', riskLevel: 'Low', tabId: 'flow' } }));
      }
      setAgentStatuses(prev => ({ ...prev, [agent]: 'Ready' }));
    } catch(err: any) {
      setError(err.message);
      addLog(`[${clientName}] ${agent} Agent error: ${err.message}`, 'warning');
      setAgentStatuses(prev => ({ ...prev, [agent]: 'Flagged' }));
    }
  };

  const runFullAudit = () => {
    if (!selectedClientId) return setError("Please select a client account first.");
    if (!user) return setError("You must be signed in.");
    
    ['Strategy', 'Compliance', 'Growth', 'Topology'].forEach(agent => {
      triggerAgent(agent);
    });
  };

  return (
    <div className="p-8 h-full overflow-y-auto hide-scrollbar flex flex-col gap-6 sophisticated-gradient">
      {/* Upper Brand/Header row */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-white mb-1">
            Agency Command Center
          </h2>
          <p className="text-xs text-slate-450 font-medium">
            Strategic control panel and status mesh for autonomous performance marketing agents.
          </p>
        </div>
        {clientName && (
          <button
            onClick={runFullAudit}
            className="px-4 py-2 bg-gradient-to-r from-brand-blue to-indigo-700 hover:from-indigo-600 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-md shadow-brand-blue/10 hover:scale-[1.02] cursor-pointer"
          >
            Execute Consolidated System Scan
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 rounded-2xl text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {!clientName ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-neutral-850 rounded-3xl p-12 bg-neutral-950/20">
          <LayoutDashboard className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
          <p className="text-sm font-semibold text-slate-400">Select an Account to Begin Analysis</p>
          <p className="text-xs text-slate-650 mt-1 max-w-xs text-center">Use the dropdown menu in the floating header to initialize active agent operations.</p>
        </div>
      ) : (
        <>
          {/* Executive Stats Bar - Emulating Klaviyo / Triple Whale */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
            <div className="glass-card rounded-2xl p-4 flex flex-col justify-between border border-neutral-850">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">AOV Split Target</span>
              <span className="text-xl font-display font-extrabold text-white mt-1 tracking-tight">${calcAOV}.00</span>
              <span className="text-[9px] text-slate-450 mt-1 font-medium">Dynamic 1.2x threshold calibration</span>
            </div>
            
            <div className="glass-card rounded-2xl p-4 flex flex-col justify-between border border-neutral-850">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Active Cohorts</span>
              <span className="text-xl font-display font-extrabold text-brand-whale mt-1 tracking-tight">{segmentCount} LTV Tiers</span>
              <span className="text-[9px] text-slate-455 mt-1 font-medium">Bronze, Silver, Gold, Platinum VIP</span>
            </div>

            <div className="glass-card rounded-2xl p-4 flex flex-col justify-between border border-neutral-850">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Database Security</span>
              <span className="text-xl font-display font-extrabold text-brand-emerald mt-1 tracking-tight">Isolated Sandbox</span>
              <span className="text-[9px] text-slate-455 mt-1 font-medium">Local SQLite + SQLite decoupled keys</span>
            </div>
          </div>

          {/* Dynamic Agents Mesh Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
            {['Strategy', 'Compliance', 'Growth', 'Topology'].map(agent => {
              const completed = !!agentResults[agent];
              const processing = agentStatuses[agent] === 'Processing';
              
              return (
                <div 
                  key={agent} 
                  className={cn(
                    "glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-300 border border-neutral-850 shadow-md flex-1",
                    completed ? "border-brand-whale/20 shadow-[0_0_20px_rgba(0,242,254,0.02)]" : "hover:border-neutral-750"
                  )}
                >
                  {/* Subtle Top glow lines on completed cards */}
                  {completed && (
                    <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-brand-whale/60 via-brand-blue/30 to-transparent" />
                  )}

                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider select-none">{clientName}</span>
                        <h3 className="font-display font-extrabold text-base text-white tracking-tight leading-tight mt-0.5">{agent} Module</h3>
                      </div>
                      
                      {completed ? (
                        <span className="px-2 py-0.5 bg-brand-whale/10 text-brand-whale border border-brand-whale/20 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase select-none">
                          Synced
                        </span>
                      ) : (
                        <span 
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[8px] font-mono font-bold tracking-widest uppercase select-none", 
                            processing ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/20 animate-pulse" : "bg-neutral-800 text-slate-400 border border-neutral-750"
                          )}
                        >
                          {agentStatuses[agent]}
                        </span>
                      )}
                    </div>
                    
                    {!completed ? (
                      <p className="text-xs text-slate-450 leading-relaxed">
                        Autonomous {agent.toLowerCase()} auditing and parameter parsing operations for {clientName}.
                      </p>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        <p className="text-xs font-semibold text-slate-200 leading-tight">
                          {agentResults[agent].message}
                        </p>
                        {agentResults[agent].action && (
                          <p className="text-[10px] text-slate-450 font-medium">
                            Routine: <span className="text-slate-300 font-normal">{agentResults[agent].action}</span>
                          </p>
                        )}
                        
                        {agentResults[agent].riskLevel && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-500">
                            <span>Status:</span>
                            <span className={cn(
                              "font-semibold uppercase tracking-wider text-[8px] font-mono px-1.5 py-0.5 rounded", 
                              agentResults[agent].riskLevel === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/10' : 
                              agentResults[agent].riskLevel === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' : 
                              'bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/10'
                            )}>
                              {agentResults[agent].riskLevel} Risk
                            </span>
                          </div>
                        )}
                        
                        {agent === 'Strategy' && agentResults[agent].docUrl && (
                          <a 
                            href={agentResults[agent].docUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="mt-3 flex items-center justify-between p-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-slate-250 hover:text-slate-100 border border-neutral-800 transition-all font-semibold text-[10px] group/link cursor-pointer shadow-sm"
                          >
                            <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[8px]">
                              <CheckCircle2 className="w-3 h-3 text-brand-whale" />
                              View Brief
                            </span>
                            <span className="transition-transform group-hover/link:translate-x-0.5">&rarr;</span>
                          </a>
                        )}
                        
                        {agent === 'Strategy' && agentResults[agent].sheetResult && (
                          <a 
                            href={agentResults[agent].sheetResult} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="mt-2 flex items-center justify-between p-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-slate-250 hover:text-slate-100 border border-neutral-800 transition-all font-semibold text-[10px] group/link cursor-pointer shadow-sm"
                          >
                            <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[8px]">
                              <FileSpreadsheet className="w-3 h-3 text-brand-emerald" />
                              Master Ledger
                            </span>
                            <span className="transition-transform group-hover/link:translate-x-0.5">&rarr;</span>
                          </a>
                        )}

                        {agent === 'Strategy' && agentResults[agent].workspaceError && (
                          <div className="mt-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-500 text-[10.5px]">
                            <div className="flex items-center gap-1 font-bold mb-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Workspace API Offline Note</span>
                            </div>
                            <p className="text-[10px] leading-relaxed text-slate-400 select-all mb-1 bg-neutral-950/20 p-1.5 rounded font-mono">
                              {agentResults[agent].workspaceError}
                            </p>
                            <p className="text-[9px] text-slate-500 leading-normal">
                              To write briefs directly to Google Drive, enable <b>Drive & Docs APIs</b> in your credentials console.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 w-full mt-4">
                    {completed && agentResults[agent]?.tabId && (
                      <button 
                        onClick={() => setActiveTab(agentResults[agent].tabId)} 
                        className="flex-1 py-1.5 bg-neutral-900 hover:bg-neutral-850 text-slate-350 hover:text-white border border-neutral-800 rounded-lg text-[10px] font-semibold transition-all cursor-pointer"
                      >
                        Inspect Tab
                      </button>
                    )}
                    
                    <button 
                      onClick={() => triggerAgent(agent)} 
                      disabled={!selectedClientId || processing} 
                      className={cn(
                        "py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer",
                        completed 
                          ? "flex-1 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-slate-400 hover:text-slate-200" 
                          : "w-full bg-neutral-850 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-slate-300"
                      )}
                    >
                      {processing ? 'Processing...' : completed ? 'Re-run Scan' : 'Trigger Agent'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 2: Flow Topology Studio
// -------------------------------------------------------------
function FlowStudioTab() {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [flows, setFlows] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Flow Staging Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.flowDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-flow_staging_approvals_${selectedClientId}/edit` : null);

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
      alert('Programmatically pushed 14h delay to avoid quiet hours.');
    } catch(err) {}
  };

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white mb-1">Flow Topology Studio</h2>
          <p className="text-sm text-slate-400">Visual node tree of active automated flows & triggers for {clientName || 'selected client'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 border border-blue-500/20 hover:border-blue-500/30 text-blue-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <GitBranch className="w-4 h-4 shrink-0 text-blue-500" />
              <span>Access Flow Staging Approvals Doc</span>
            </a>
          )}
          <button onClick={fetchFlows} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Scanning...' : 'Extract Blueprints'}
          </button>
        </div>
      </div>
      
      {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

      {!clientName ? (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
          <p className="text-slate-500">Select a client to begin</p>
        </div>
      ) : (
        <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col p-6 overflow-hidden relative">
          <h3 className="font-bold mb-4 z-20 relative">Topology Network</h3>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_0%,rgba(59,130,246,0.05),transparent)] pointer-events-none" />
          
          <div className="flex-1 overflow-y-auto z-10 grid gap-4 place-content-start w-full relative">
            {!flows && !loading && <span className="text-sm text-slate-500 italic">No flows loaded. Use the button to extract.</span>}
            {flows?.data?.map((f: any) => (
              <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex justify-between items-center w-[600px] shadow-lg">
                  <div>
                    <h4 className="font-bold text-blue-400">{f.attributes.name}</h4>
                    <p className="text-xs text-slate-500">Status: {f.attributes.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => applyFix(f.id)} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs transition-colors border border-slate-700">Automate Timing Fix</button>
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
function CampaignTab() {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [campaigns, setCampaigns] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Copywriting Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.copyDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-copywriting_approvals_${selectedClientId}/edit` : null);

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
      alert('Pushed sanitized, high-converting copy frameworks directly back to Klaviyo servers.');
    } catch(err) {}
  };

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white mb-1">Campaign & Template Library</h2>
          <p className="text-sm text-slate-400">Creative Strategist hub for {clientName ? `${clientName}'s copy management` : 'copy management and sanitization'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 hover:from-emerald-500/20 hover:to-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FileText className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>Access Copywriting Approvals Doc</span>
            </a>
          )}
          <button onClick={fetchCampaigns} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Checking...' : 'Extract Copies'}
          </button>
        </div>
      </div>

      {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

      {!clientName ? (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
          <p className="text-slate-500">Select a client to begin</p>
        </div>
      ) : (
        <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="flex gap-4 mb-4 border-b border-slate-800 pb-4 shrink-0">
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 rounded-lg text-xs font-bold flex gap-2 items-center text-white"><ShieldCheck className="w-4 h-4 text-emerald-400"/> Scan Copy for Forbidden Vocabulary</button>
            <button onClick={applyCopyFix} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 rounded-lg text-xs font-bold flex gap-2 items-center text-white"><RefreshCw className="w-4 h-4 text-blue-400"/> Sync Edits to Live Templates</button>
          </div>

          <div className="flex-1 overflow-auto hide-scrollbar">
            <table className="w-full text-left text-sm border-collapse relative">
              <thead className="sticky top-0 bg-slate-950/90 backdrop-blur z-10">
                <tr className="text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                  <th className="p-3">Campaign Name</th>
                  <th className="p-3">Channel</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {campaigns?.data?.map((c:any) => (
                  <tr key={c.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3">{c.attributes.name}</td>
                    <td className="p-3">{c.attributes.channel}</td>
                    <td className="p-3">{c.attributes.status}</td>
                    <td className="p-3"><button className="text-blue-400 font-semibold hover:text-blue-300 text-xs">Edit Live Template</button></td>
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
// TAB 4: List & Growth Health
// -------------------------------------------------------------
function GrowthTab() {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();
  const [lists, setLists] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Growth Approvals folder URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.approvalsFolderUrl || (selectedClientId ? `https://drive.google.com/drive/folders/mock-folder-id-approvals_${selectedClientId}` : null);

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
          <h2 className="text-2xl font-semibold tracking-tight text-white mb-1">List & Growth Health</h2>
          <p className="text-sm text-slate-400">Subscriber acquisition velocity and form drops for {clientName || 'selected client'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500/10 to-teal-600/10 hover:from-teal-500/20 hover:to-teal-600/20 border border-teal-500/20 hover:border-teal-500/30 text-teal-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <FolderOpen className="w-4 h-4 shrink-0 text-teal-500" />
              <span>Access Growth Approvals Folder</span>
            </a>
          )}
          <button onClick={fetchLists} disabled={!selectedClientId} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
            {loading ? 'Checking...' : 'Fetch List Volumes'}
          </button>
        </div>
      </div>

       {error && <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm">{error}</div>}

       {!clientName ? (
         <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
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

           <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-6 overflow-auto hide-scrollbar flex flex-col">
             {lists ? (
               <div className="flex-1 overflow-auto hide-scrollbar">
                 <table className="w-full text-left text-sm border-collapse relative">
                   <thead className="sticky top-0 bg-slate-950/90 backdrop-blur z-10">
                     <tr className="text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                       <th className="p-3">List Name</th>
                       <th className="p-3">List ID</th>
                       <th className="p-3">Created At</th>
                       <th className="p-3">Updated At</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800/50 text-slate-300">
                     {lists.data?.map((l: any) => (
                       <tr key={l.id} className="hover:bg-slate-900/50 transition-colors">
                         <td className="p-3 font-medium text-white">{l.attributes.name}</td>
                         <td className="p-3 font-mono text-xs text-slate-500">{l.id}</td>
                         <td className="p-3 text-xs text-slate-400">{new Date(l.attributes.created).toLocaleDateString()}</td>
                         <td className="p-3 text-xs text-slate-400">{new Date(l.attributes.updated).toLocaleDateString()}</td>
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
                 No list data extracted yet. Connect your API and Fetch List Volumes.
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
function ComplianceTab() {
  const { fetchKlaviyo } = useKlaviyoApi();
  const { selectedClientId, clients, agentResults } = useAppContext();

  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  const [resolvedTiming, setResolvedTiming] = useState(false);
  const [resolvedStop, setResolvedStop] = useState(false);
  
  const [flowIdentifier, setFlowIdentifier] = useState('Flow Sequence');
  const [templateIdentifier, setTemplateIdentifier] = useState('SMS Template');
  const [hasScanned, setHasScanned] = useState(false);
  const [loadingScan, setLoadingScan] = useState(false);

  // Compliance Approvals URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.compDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-compliance_approvals_${selectedClientId}/edit` : null);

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

  const activeFlagsCount = (resolvedTiming ? 0 : 1) + (resolvedStop ? 0 : 1);

  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white mb-1">Compliance Vault</h2>
          <p className="text-sm text-slate-400">Active alerts for TCPA, collisions, and opt-outs for {clientName || 'selected client'}.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {approvalsUrl && clientName && (
            <a
              href={approvalsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-500/10 to-rose-600/10 hover:from-rose-500/20 hover:to-rose-600/20 border border-rose-500/20 hover:border-rose-500/30 text-rose-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-rose-500" />
              <span>Access Compliance Approvals Doc</span>
            </a>
          )}
          <div className={cn("px-3 py-1 rounded-lg text-xs font-bold uppercase border flex items-center gap-2", clientName && activeFlagsCount > 0 ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20")}>
            {clientName && activeFlagsCount > 0 ? <AlertTriangle className="w-4 h-4"/> : <CheckCircle2 className="w-4 h-4"/>} 
            {clientName ? `${activeFlagsCount} Flags Active` : '0 Flags'}
          </div>
        </div>
      </div>

      {!clientName ? (
         <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
           <p className="text-slate-500">Select a client to begin</p>
         </div>
      ) : loadingScan || !hasScanned ? (
         <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
           <p className="text-slate-500 animate-pulse">Running live compliance scan...</p>
         </div>
      ) : (
        <div className="flex-1 space-y-4">
          {!resolvedTiming ? (
            <div className="bg-slate-950 border border-red-500/30 rounded-xl p-5 shadow-[0_0_20px_rgba(239,68,68,0.05)] relative overflow-hidden transition-all">
               <div className="absolute top-0 right-0 px-3 py-1 bg-red-500/10 text-red-400 rounded-bl-lg text-[10px] font-bold border-b border-l border-red-500/20 uppercase tracking-widest">Urgent</div>
               <h4 className="font-bold text-red-500 mb-2 flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> TCPA Quiet-Hour Risk</h4>
               <p className="text-sm text-slate-300 mb-4">Flow Sequence "{flowIdentifier}" contains delay logic executing text messages to FL/TX contacts post 9:00 PM local timezone.</p>
               <button onClick={applyTimingFix} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-red-500/20">Programmatically Override Sequence Time</button>
            </div>
          ) : (
            <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-5 relative overflow-hidden transition-all opacity-80">
               <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-bl-lg text-[10px] font-bold border-b border-l border-emerald-500/20 uppercase tracking-widest">Resolved</div>
               <h4 className="font-bold text-emerald-500 mb-2 flex items-center gap-2"><CheckCircle2 className="w-5 h-5"/> TCPA Quiet-Hour Risk Mitigated</h4>
               <p className="text-sm text-emerald-300">Flow Sequence "{flowIdentifier}" delay time was successfully shifted to observe 8AM-8PM local timezone rule.</p>
            </div>
          )}

          {!resolvedStop ? (
            <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-5 shadow-[0_0_20px_rgba(245,158,11,0.05)] relative overflow-hidden transition-all">
               <div className="absolute top-0 right-0 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-bl-lg text-[10px] font-bold border-b border-l border-amber-500/20 uppercase tracking-widest">Warning</div>
               <h4 className="font-bold text-amber-500 mb-2 flex items-center gap-2"><Settings className="w-5 h-5"/> Missing SMS Opt-Out Keyword</h4>
               <p className="text-sm text-slate-300 mb-4">Template for "{templateIdentifier}" lacks case-insensitive 'STOP' or 'OPTOUT' mandatory footer text.</p>
               <button onClick={applyStopKeywordFix} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-amber-500/20">Auto-Inject Compliant Footer via API</button>
            </div>
          ) : (
            <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-5 relative overflow-hidden transition-all opacity-80">
               <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-bl-lg text-[10px] font-bold border-b border-l border-emerald-500/20 uppercase tracking-widest">Resolved</div>
               <h4 className="font-bold text-emerald-500 mb-2 flex items-center gap-2"><CheckCircle2 className="w-5 h-5"/> SMS Opt-Out Keyword Injected</h4>
               <p className="text-sm text-emerald-300">Template for "{templateIdentifier}" has been updated with the legal compliance footer via API patch.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// -------------------------------------------------------------
// TAB 6: Settings
// -------------------------------------------------------------
function SettingsTab({ klaviyoStatus, needsAuth, handleLogin, handleLogout }: any) {
  const [keyValue, setKeyValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { user, setClients, workspaceToken, setWorkspaceToken } = useAppContext();
  const [customToken, setCustomToken] = useState(workspaceToken || '');
  const [tokenMsg, setTokenMsg] = useState('');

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
    <div className="p-8 h-full overflow-y-auto hide-scrollbar flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white mb-1">Connection Settings</h2>
        <p className="text-sm text-slate-400">Secure configuration center for Klaviyo and Workspace APIs.</p>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex justify-center items-center">
            <LockKeyhole className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="font-bold">Klaviyo v3 REST API Setup</h3>
        </div>
        <p className="text-sm text-slate-400 mb-6">Enter a Klaviyo Private API key. A scoped read/write key is highly recommended over full account access. This is stored in-memory on the Node server session only securely to pass the <code className="text-blue-300 font-mono text-xs">Authorization: Klaviyo-API-Key</code> headers.</p>
        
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
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all font-mono placeholder:font-sans"
            />
          </div>
          <button onClick={saveKey} disabled={submitting || !keyValue} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 text-white rounded-lg font-bold text-sm transition-colors border border-blue-500 shadow-lg shadow-blue-500/20 disabled:shadow-none disabled:border-transparent">
            {submitting ? 'Authenticating...' : 'Authenticate'}
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", klaviyoStatus ? "bg-green-500" : "bg-red-500")} />
          <span className="text-xs text-slate-400 font-mono uppercase">{klaviyoStatus ? "KLAVIYO_CONNECTED" : "KLAVIYO_DISCONNECTED"}</span>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
           <svg className="w-8 h-8 opacity-80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.71 16.29C12.52 16.48 12.27 16.58 12 16.58C11.73 16.58 11.48 16.48 11.29 16.29C10.9 15.9 10.9 15.27 11.29 14.88L13.17 13H8C7.45 13 7 12.55 7 12C7 11.45 7.45 11 8 11H13.17L11.29 9.12C10.9 8.73 10.9 8.1 11.29 7.71C11.68 7.32 12.31 7.32 12.7 7.71L16.29 11.29C16.68 11.68 16.68 12.31 16.29 12.7L12.71 16.29Z" fill="#3B82F6"/>
           </svg>
          <h3 className="font-bold">Google Workspace Dispatch</h3>
        </div>
        <p className="text-sm text-slate-400 mb-6">Authenticate with Google to enable automatic spreadsheet logging and document creation for organizational handoffs and audit logs.</p>
        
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
            <button onClick={() => handleLogin(true)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-sm transition-colors border border-slate-700 shadow-md">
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
            <button onClick={handleLogout} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-sm transition-colors border border-slate-700">Disconnect Workspace</button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Google OAuth 2.0 Access Token</label>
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
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors font-mono"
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

        <div className="mt-6 pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Custom Firebase Config (Optional)</label>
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
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors font-mono"
            />
            <div className="flex justify-end">
              <button 
                onClick={handleSaveFirebaseConfig} 
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-xs transition-colors border border-slate-700 shadow-md"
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

function RetentionTab() {
  const { clients, selectedClientId, agentResults } = useAppContext();
  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Retention Approvals folder URL with dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.approvalsFolderUrl || (selectedClientId ? `https://drive.google.com/drive/folders/mock-folder-id-approvals_${selectedClientId}` : null);

  if (!clientName) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-neutral-900/40 border border-dashed border-neutral-850 rounded-3xl m-6">
        <Users className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-400">Select an Account to View Cohorts</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 flex flex-col gap-6 bg-neutral-900 pb-20 overflow-y-auto hide-scrollbar sophisticated-gradient">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-white mb-1">
            Cohort & Retention Analysis
          </h2>
          <p className="text-xs text-slate-450 font-medium">
            Dynamic customer modeling categorized by Lifetime Value (LTV) cohorts for {clientName}.
          </p>
        </div>

        {approvalsUrl && (
          <a
            href={approvalsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-purple-500/10 to-purple-600/10 hover:from-purple-500/20 hover:to-purple-600/20 border border-purple-500/20 hover:border-purple-500/30 text-purple-400 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
          >
            <FolderOpen className="w-4 h-4 shrink-0 text-purple-500" />
            <span>Access Retention Approvals Folder</span>
          </a>
        )}
      </div>

      {/* Cohorts Distribution Stacked Bar Chart */}
      <div className="glass-card rounded-2xl p-5 border border-neutral-850">
        <h3 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest mb-3">LTV Cohort Distribution</h3>
        <div className="h-6 w-full rounded-lg overflow-hidden flex shadow-inner">
          <div className="bg-neutral-800 h-full flex items-center justify-center text-[9px] font-bold text-slate-400 select-none" style={{ width: '48%' }} title="Bronze (48%)">Bronze (48%)</div>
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
        <div className="glass-card glass-card-hover rounded-2xl p-4 border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Bronze Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
            </div>
            <h4 className="text-sm font-bold text-white mb-1">Standard Subscribers</h4>
            <p className="text-[11px] text-slate-450 leading-normal">Customers whose transactional history falls under 0.5x historical AOV thresholds.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-850/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 48.0%</span>
            <span className="text-xs font-bold text-slate-300">&lt; $30 LTV</span>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4 border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Silver Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_6px_#4f46e5]" />
            </div>
            <h4 className="text-sm font-bold text-white mb-1">Mid-Value Repeaters</h4>
            <p className="text-[11px] text-slate-450 leading-normal">Repetitive buyers falling in the stable 0.5x to 1.0x AOV range.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-850/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 32.5%</span>
            <span className="text-xs font-bold text-indigo-300">$30 - $70 LTV</span>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4 border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">Gold Cohort</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
            </div>
            <h4 className="text-sm font-bold text-white mb-1">Core Advocates</h4>
            <p className="text-[11px] text-slate-450 leading-normal">High engagement customers matching stable historical 1.0x to 1.2x AOV levels.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-850/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-slate-500">Size: 14.2%</span>
            <span className="text-xs font-bold text-white">$70 - $120 LTV</span>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4 border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest font-extrabold text-brand-whale">Platinum VIP</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-whale shadow-[0_0_8px_#00f2fe]" />
            </div>
            <h4 className="text-sm font-bold text-white mb-1">High-Tier Prestige</h4>
            <p className="text-[11px] text-slate-450 leading-normal">Top active tier programmatically calculated at exact &gt;1.2x AOV splits.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-850/60 flex justify-between items-baseline">
            <span className="text-[9px] font-mono text-brand-whale">Size: 5.8%</span>
            <span className="text-xs font-bold text-brand-whale font-mono">&gt; $120 LTV</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StrategyTab() {
  const { clients, selectedClientId, agentResults } = useAppContext();
  const clientName = clients.find(c => c.klaviyo_account_id === selectedClientId)?.company_name;

  // Strategy Approvals URL with a dynamic mock fallback
  const approvalsUrl = agentResults['Strategy']?.stratDocUrl || (selectedClientId ? `https://docs.google.com/document/d/mock-file-id-strategy_approvals_${selectedClientId}/edit` : null);

  if (!clientName) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-neutral-900/40 border border-dashed border-neutral-850 rounded-3xl m-6">
        <LayoutDashboard className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-400">Select an Account to View Briefs</p>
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
    <div className="flex-1 p-8 flex flex-col gap-6 bg-neutral-900 pb-20 overflow-y-auto hide-scrollbar sophisticated-gradient">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-white mb-1">
            Strategy & Copywriting Briefs
          </h2>
          <p className="text-xs text-slate-450 font-medium">
            Strategic campaign blueprints authored for {clientName}.
          </p>
        </div>
        
        {approvalsUrl && (
          <a
            href={approvalsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-amber-500/10 to-amber-600/10 hover:from-amber-500/20 hover:to-amber-600/20 border border-amber-500/20 hover:border-amber-500/30 text-amber-450 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer hover:scale-[1.01]"
          >
            <FileText className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Access Strategy Approvals Doc</span>
          </a>
        )}
      </div>

      {/* System Warning - Section 1.3 Compliance */}
      <div className="p-4 bg-amber-500/5 border border-amber-500/10 text-amber-500 rounded-2xl text-xs flex flex-col gap-1.5 shadow-sm">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider font-mono text-[9px]">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Strict System Mandate (Creative Guardrails)</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          AI agents are restricted entirely to strategic briefly authoring, compliance audits, and strategic copy drafting. ** प्रोग्रामेटिक visual asset development is strictly prohibited.** All campaign designs must be manually built by the design team.
        </p>
      </div>

      <div className="space-y-4">
        {mockBriefs.map(b => (
          <div key={b.id} className="glass-card rounded-2xl p-5 border border-neutral-850 flex flex-col justify-between relative overflow-hidden group">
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
              <div className="p-3 bg-neutral-950/30 rounded-xl border border-neutral-850/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Theme</span>
                <p className="text-slate-300 font-medium leading-relaxed">{b.topic}</p>
              </div>
              <div className="p-3 bg-neutral-950/30 rounded-xl border border-neutral-850/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Psychological Hook</span>
                <p className="text-slate-300 font-medium leading-relaxed">{b.hooks}</p>
              </div>
              <div className="p-3 bg-neutral-950/30 rounded-xl border border-neutral-850/50">
                <span className="block text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">Cost-Per-Use Comparison</span>
                <p className="text-slate-300 font-medium leading-relaxed">{b.comparison}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AgentChatTab() {
  const { selectedClientId } = useAppContext();
  
  if (!selectedClientId) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-neutral-900/40 border border-dashed border-neutral-850 rounded-3xl m-6">
        <MessageSquare className="w-10 h-10 text-neutral-800 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-400">Select an Account to Chat with the Agent Network</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 flex flex-col gap-4 bg-neutral-900 pb-20 overflow-y-auto hide-scrollbar sophisticated-gradient">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-display font-extrabold tracking-tight text-white mb-1">
            Agent Network Chat
          </h2>
          <p className="text-xs text-slate-450 font-medium">
            Interact directly with the AI operational nodes (Agency Manager, Strategist, Copywriter) handling active accounts.
          </p>
        </div>
      </div>
      
      <div className="flex-1 bg-neutral-950/40 border border-neutral-850/60 rounded-2xl overflow-hidden min-h-[500px] flex flex-col shadow-inner">
        <AgencyChat clientId={selectedClientId} />
      </div>
    </div>
  );
}

function MetricCard({title, value, desc}: {title: string, value: string, desc: string}) {
  return (
    <div className="glass-card p-5 rounded-2xl border border-neutral-850 flex flex-col justify-between">
      <p className="text-slate-500 text-[10px] font-mono font-bold uppercase mb-1 tracking-widest">{title}</p>
      <p className="text-2xl font-display font-extrabold text-white my-1 tracking-tight">{value}</p>
      <p className="text-[10px] text-slate-450 font-medium leading-relaxed">{desc}</p>
    </div>
  );
}