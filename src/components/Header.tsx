import React from 'react';
import { FileSpreadsheet, AlertTriangle, CheckCircle2, RefreshCw, UserCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { logout } from '../lib/firebase';

interface HeaderProps {
  klaviyoStatus: boolean;
  syncToSheets: () => void;
}

export function Header({ klaviyoStatus, syncToSheets }: HeaderProps) {
  const { user, setUser, clients, selectedClientId, setSelectedClientId, workspaceToken, setWorkspaceToken } = useAppContext();
  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setWorkspaceToken(null);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await syncToSheets();
    setTimeout(() => setIsSyncing(false), 2000);
  };

  // Get user initials for avatar fallback
  const getInitials = () => {
    if (!user) return 'AD';
    if (user.displayName) {
      const parts = user.displayName.split(' ');
      return parts.map((p: string) => p[0]).join('').substring(0, 2).toUpperCase();
    }
    return user.email ? user.email.substring(0, 2).toUpperCase() : 'U';
  };

  const isMock = workspaceToken?.startsWith("mock-") || workspaceToken?.includes("mock");

  return (
    <header className="h-16 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800/60 flex items-center justify-between px-6 shrink-0 z-50 sticky top-0">
      {/* Left Brand Area */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-brand-blue to-brand-whale rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-md shadow-blue-500/10 triple-whale-glow select-none">
          ASC
        </div>
        <div className="flex flex-col">
          <h1 className="font-display font-extrabold text-sm tracking-tight text-white select-none">
            ASCND DIGITAL
          </h1>
          <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase select-none hidden sm:block">
            Lifecycle Command Center
          </span>
        </div>
      </div>
      
      {/* Right Control Area */}
      <div className="flex items-center gap-4">
        {user && (
          <>
            {/* Active Client Dropdown Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider hidden md:inline">Account:</span>
              {clients.length > 0 ? (
                <select 
                  value={selectedClientId} 
                  onChange={e => setSelectedClientId(e.target.value)}
                  className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-slate-200 text-xs rounded-xl px-3 py-1.5 outline-none font-medium cursor-pointer transition-colors shadow-inner"
                >
                  {clients.map(c => (
                    <option key={c.klaviyo_account_id} value={c.klaviyo_account_id}>
                      {c.company_name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-slate-600 bg-neutral-900/50 border border-neutral-800 px-3 py-1.5 rounded-xl italic">No active clients</span>
              )}
            </div>

            {/* Glowing System Integration Status Pills */}
            <div className="flex items-center gap-2">
              {klaviyoStatus && workspaceToken ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-emerald/10 border border-brand-emerald/20 rounded-full text-brand-emerald text-[9px] font-bold uppercase tracking-wider font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
                  {isMock ? "Mock Connected" : "Core Live"}
                </div>
              ) : klaviyoStatus ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-whale/10 border border-brand-whale/20 rounded-full text-brand-whale text-[9px] font-bold uppercase tracking-wider font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-whale animate-pulse" />
                  Klaviyo OK
                </div>
              ) : workspaceToken ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-blue/10 border border-brand-blue/20 rounded-full text-brand-blue text-[9px] font-bold uppercase tracking-wider font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-pulse" />
                  Workspace OK
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-[9px] font-bold uppercase tracking-wider font-mono">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  Offline Sandbox
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="h-6 w-[1px] bg-neutral-800" />

            <button 
              onClick={handleSync}
              disabled={isSyncing || !workspaceToken}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-850 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 rounded-xl text-xs font-semibold transition-all border border-neutral-800 hover:border-neutral-700 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-brand-emerald" />
              <span className="hidden sm:inline">Sync Ledger</span>
              {isSyncing && <RefreshCw className="w-3 h-3 animate-spin text-slate-400" />}
            </button>

            {/* Profile Avatar & Sign Out */}
            <div className="flex items-center gap-3 pl-1 border-l border-neutral-800">
              <div className="relative group">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName || 'User'} 
                    className="w-8 h-8 rounded-xl border border-neutral-800 group-hover:border-neutral-700 transition-colors shadow-sm select-none"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-neutral-800 to-neutral-750 border border-neutral-700 flex items-center justify-center font-display font-bold text-white text-xs select-none shadow-sm">
                    {getInitials()}
                  </div>
                )}
                
                {/* Active connection visual badge */}
                <span className="absolute bottom-[-1px] right-[-1px] w-2.5 h-2.5 bg-brand-emerald border border-neutral-950 rounded-full flex items-center justify-center">
                  <UserCheck className="w-1.5 h-1.5 text-white" style={{ strokeWidth: 3 }} />
                </span>
              </div>
              
              <div className="flex flex-col hidden lg:flex select-none">
                <span className="text-xs font-semibold text-slate-200 leading-tight">
                  {user.displayName || 'Luke'}
                </span>
                <span className="text-[9px] text-slate-500 font-mono truncate max-w-[120px]">
                  {isMock ? 'Offline Developer' : user.email || 'munozluke1@gmail.com'}
                </span>
              </div>

              <button 
                onClick={handleLogout}
                className="px-3 py-1.5 bg-neutral-900 hover:bg-red-950/20 text-slate-400 hover:text-red-400 rounded-xl text-xs font-semibold transition-all border border-neutral-800 hover:border-red-900/30 shadow-sm cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
