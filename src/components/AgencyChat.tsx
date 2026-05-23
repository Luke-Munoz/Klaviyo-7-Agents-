import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, Play, Cpu, Sparkles, Shield, AlertCircle } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Stage {
  agent: string;
  role: string;
  message: string;
  status: 'success' | 'warning' | 'info' | 'error';
  timestamp: string;
}

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  stages?: Stage[];
}

function AutonomousTimeline({ stages }: { stages: Stage[] }) {
  const [expandedStage, setExpandedStage] = useState<number | null>(0); // Default expand first stage

  const getAgentEmoji = (agent: string) => {
    switch (agent) {
      case 'Agency Manager': return '📋';
      case 'Strategist': return '🎯';
      case 'Creative Strategist': return '🎨';
      case 'Compliance Auditor': return '⚖️';
      case 'Klaviyo Flow Architect': return '🛠️';
      default: return '🤖';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'warning': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'error': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default: return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    }
  };

  return (
    <div className="space-y-4 my-3 w-full bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/60">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
          </span>
          Autonomous Stage Logs
        </h4>
        <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
          <Cpu className="w-3 h-3 animate-spin duration-3000" /> 7-Agent Mesh Engine
        </span>
      </div>

      <div className="relative border-l border-slate-800/80 ml-3 pl-6 space-y-5 py-2">
        {stages.map((stage, idx) => {
          const isExpanded = expandedStage === idx;
          const statusColors = getStatusColor(stage.status);

          return (
            <div key={idx} className="relative group transition-all duration-200">
              {/* Dot indicator */}
              <div className="absolute -left-[35px] top-1 flex items-center justify-center">
                <span className={`w-7 h-7 rounded-full text-sm flex items-center justify-center border font-bold transition-all ${
                  stage.status === 'success' ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)]' :
                  stage.status === 'warning' ? 'bg-amber-950/80 border-amber-500/40 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.15)]' :
                  'bg-indigo-950/80 border-indigo-500/40 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.15)]'
                }`}>
                  {getAgentEmoji(stage.agent)}
                </span>
              </div>

              {/* Card Container */}
              <div className="border border-slate-800/75 rounded-2xl bg-slate-950/40 hover:bg-slate-900/20 transition-all overflow-hidden">
                {/* Header */}
                <button
                  type="button"
                  onClick={() => setExpandedStage(isExpanded ? null : idx)}
                  className="w-full flex items-center justify-between p-3.5 text-left focus:outline-none"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {stage.agent}
                      </span>
                      <span className="text-[9px] text-slate-400 px-2 py-0.5 bg-slate-900/80 border border-slate-800/60 rounded">
                        {stage.role}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500 mt-1 block">
                      {new Date(stage.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className={`text-[9px] font-bold px-2 py-0.5 border rounded-full uppercase tracking-wider flex items-center gap-1 ${statusColors}`}>
                      {stage.status === 'success' && <CheckCircle2 className="w-2.5 h-2.5" />}
                      {stage.status === 'warning' && <AlertTriangle className="w-2.5 h-2.5" />}
                      {stage.status === 'success' ? 'Verified' : stage.status === 'warning' ? 'Audited & Fixed' : 'Staged'}
                    </span>
                    <span className="text-slate-500 hover:text-slate-300 transition-colors">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>

                {/* Body Content */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1.5 border-t border-slate-800/40 bg-slate-950/60 text-slate-300 text-xs font-mono whitespace-pre-line leading-relaxed max-h-[350px] overflow-y-auto">
                    {stage.message}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AgencyChat({ clientId }: { clientId: string }) {
  const { user, clients, agentResults } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState('Autonomous Agent Team');
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentClient = clients.find(c => c.klaviyo_account_id === clientId);

  const AGENTS = [
    'Autonomous Agent Team',
    'Agency Manager',
    'Strategist',
    'Creative Strategist',
    'Klaviyo Flow Architect',
    'Retention Analyst',
    'Email/SMS Specialist',
    'Compliance Auditor'
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !clientId) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-firebase-token': token,
          'x-client-id': clientId
        },
        body: JSON.stringify({ 
          message: userMsg, 
          clientId,
          clientName: currentClient?.company_name || clientId,
          publicApiKey: currentClient?.public_api_key || 'Unknown',
          agentContext: agentResults,
          agentRole: activeAgent
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with Agency Director.');
      }

      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: data.reply || data.response || "No reply.",
        stages: data.stages
      }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  if (!clientId) return null;

  return (
    <div className="flex flex-col h-full min-h-[550px] bg-slate-950 border border-slate-800/80 rounded-2xl overflow-hidden mt-2">
      <div className="px-5 py-4 border-b border-slate-800/60 bg-slate-900/30 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            Target Agent: <span className={cn(activeAgent === 'Autonomous Agent Team' ? "text-indigo-400 font-extrabold uppercase tracking-wider" : "text-blue-400")}>{activeAgent}</span>
            {activeAgent === 'Autonomous Agent Team' && <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />}
          </h3>
          <p className="text-xs text-slate-500">Autonomous Guidance</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {AGENTS.map(agent => (
            <button
              key={agent}
              onClick={() => setActiveAgent(agent)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
                activeAgent === agent 
                  ? agent === 'Autonomous Agent Team'
                    ? "bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-[0_0_8px_rgba(99,102,241,0.1)]"
                    : "bg-blue-600/20 text-blue-300 border-blue-500/30" 
                  : "bg-slate-900/70 text-slate-400 hover:text-slate-200 border-slate-800/50 hover:border-slate-700/60 hover:bg-slate-800"
              )}
            >
              {agent === 'Autonomous Agent Team' ? '🤖 Team Collaboration' : agent}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-950/60" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm gap-2">
            <Cpu className="w-8 h-8 text-slate-700 animate-pulse" />
            <span>Ask {activeAgent === 'Autonomous Agent Team' ? 'the multi-agent network' : activeAgent} about strategic growth or campaign setup.</span>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={cn("flex flex-col w-full", m.role === 'user' ? "items-end" : "items-start")}>
              {m.role === 'ai' && m.stages && m.stages.length > 0 && (
                <div className="w-full max-w-[85%] mb-2">
                  <AutonomousTimeline stages={m.stages} />
                </div>
              )}
              <div className={cn(
                "max-w-[85%] rounded-2xl px-4.5 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                m.role === 'user' 
                  ? "bg-indigo-600/15 text-indigo-100 border border-indigo-500/30 rounded-br-none" 
                  : "bg-slate-900/40 text-slate-200 border border-slate-800/80 rounded-bl-none shadow-md"
              )}>
                {m.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/50 text-slate-400 border border-slate-800 rounded-xl rounded-bl-none px-4.5 py-3 text-sm max-w-[80%] flex items-center gap-2 shadow-inner">
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
              <span className="text-xs font-semibold text-slate-500 tracking-wide pl-1">Orchestrating 7-Agent collaboration mesh...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-900/30 border-t border-slate-800/60 backdrop-blur-sm">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder={activeAgent === 'Autonomous Agent Team' ? "Submit a high-ticket campaign goal to stage E2E..." : "Discuss strategy with this account..."}
            className="flex-1 bg-slate-950/80 border border-slate-800/80 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-slate-700 transition-colors"
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 disabled:opacity-50 text-slate-300 border border-slate-800 hover:border-slate-700/60 rounded-xl text-sm font-semibold transition-all shadow"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
