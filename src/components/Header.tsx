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
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-50 sticky top-0 shadow-sm">
      {/* Left Brand Area */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-brand-whale rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-sm select-none">
          ASC
        </div>
        <div className="flex flex-col">
          <h1 className="font-display font-extrabold text-sm tracking-tight text-slate-900 select-none">
            ASCND DIGITAL
          </h1>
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
                  className="bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs rounded-lg px-3 py-1.5 outline-none font-medium cursor-pointer transition-colors"
                >
                  {clients.map(c => (
                    <option key={c.klaviyo_account_id} value={c.klaviyo_account_id}>
                      {c.company_name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg italic">No active clients</span>
              )}
            </div>

            {/* Simple System Status Pills */}
            <div className="flex items-center gap-2">
              {klaviyoStatus && workspaceToken ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3" />
                  {isMock ? "Mock Connected" : "Connected"}
                </div>
              ) : klaviyoStatus || workspaceToken ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-full text-blue-700 text-[10px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3" />
                  Partial Setup
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-700 text-[10px] font-bold uppercase tracking-wider">
                  <AlertTriangle className="w-3 h-3" />
                  Disconnected
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="h-6 w-[1px] bg-slate-200" />

            <button 
              onClick={handleSync}
              disabled={isSyncing || !workspaceToken}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 rounded-lg text-xs font-semibold transition-all border border-slate-200 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-brand-emerald" />
              <span className="hidden sm:inline">Export to Sheets</span>
              {isSyncing && <RefreshCw className="w-3 h-3 animate-spin text-slate-400" />}
            </button>

            {/* Profile Avatar & Sign Out */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <div className="relative group">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName || 'User'} 
                    className="w-8 h-8 rounded-lg border border-slate-200 shadow-sm select-none"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-display font-bold text-slate-700 text-xs select-none shadow-sm">
                    {getInitials()}
                  </div>
                )}
                
                {/* Active connection visual badge */}
                <span className="absolute bottom-[-2px] right-[-2px] w-2.5 h-2.5 bg-brand-emerald border-2 border-white rounded-full"></span>
              </div>
              
              <div className="flex flex-col hidden lg:flex select-none">
                <span className="text-xs font-semibold text-slate-900 leading-tight">
                  {user.displayName || 'Luke'}
                </span>
                <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
                  {isMock ? 'Offline Developer' : user.email || 'munozluke1@gmail.com'}
                </span>
              </div>

              <button 
                onClick={handleLogout}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-semibold transition-all border border-slate-200 shadow-sm cursor-pointer ml-1"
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
