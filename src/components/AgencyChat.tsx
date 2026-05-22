import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function AgencyChat({ clientId }: { clientId: string }) {
  const { user, clients, agentResults } = useAppContext();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState('Agency Manager');
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentClient = clients.find(c => c.klaviyo_account_id === clientId);

  const AGENTS = [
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

      setMessages(prev => [...prev, { role: 'ai', content: data.reply || data.response || "No reply." }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  if (!clientId) return null;

  return (
    <div className="flex flex-col h-full min-h-[500px] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden mt-2">
      <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-sm">Target Agent: <span className="text-blue-400">{activeAgent}</span></h3>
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
                  ? "bg-blue-600/20 text-blue-300 border-blue-500/30" 
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
              )}
            >
              {agent}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/50" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            Ask {activeAgent} about strategic growth or client analysis.
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[80%] rounded-xl px-4 py-2 text-sm",
                m.role === 'user' 
                  ? "bg-blue-600/20 text-blue-100 border border-blue-500/30 rounded-br-none" 
                  : "bg-slate-800 text-slate-200 border border-slate-700/50 rounded-bl-none"
              )}>
                {m.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-400 border border-slate-700/50 rounded-xl rounded-bl-none px-4 py-2 text-sm max-w-[80%] flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-900 border-t border-slate-800">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Discuss strategy for this account..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-slate-600"
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-lg text-sm font-medium transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
