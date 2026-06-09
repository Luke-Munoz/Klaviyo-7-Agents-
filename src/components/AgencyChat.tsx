import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, Play, Cpu, 
  Sparkles, Shield, AlertCircle, UploadCloud, File, Trash2, Check, X 
} from 'lucide-react';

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
    <div className="space-y-4 my-3 w-full bg-slate-50/40 backdrop-blur-md border border-slate-200/80 rounded-2xl p-5 shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/60">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
          </span>
          Agent Activity
        </h4>
        <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
          <Cpu className="w-3 h-3 animate-spin duration-3000" /> Multi-Agent System
        </span>
      </div>

      <div className="relative border-l border-slate-200/80 ml-3 pl-6 space-y-5 py-2">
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
              <div className="border border-slate-200/75 rounded-2xl bg-white/40 hover:bg-slate-50/20 transition-all overflow-hidden">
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
                      <span className="text-[9px] text-slate-500 px-2 py-0.5 bg-slate-50/80 border border-slate-200/60 rounded">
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
                    <span className="text-slate-500 hover:text-slate-700 transition-colors">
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
                  <div className="px-4 pb-4 pt-1.5 border-t border-slate-200/40 bg-white/60 text-slate-700 text-xs font-mono whitespace-pre-line leading-relaxed max-h-[350px] overflow-y-auto">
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
  const { user, clients, agentResults, workspaceToken } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState('Autonomous Agent Team');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Drag and Drop File Dropper States
  const [dragActive, setDragActive] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string; path: string }[]>([]);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mismatch Modal States
  const [showMismatchModal, setShowMismatchModal] = useState(false);
  const [mismatchData, setMismatchData] = useState<{
    detectedBrand: string;
    activeBrand: string;
    tempFile: { originalname: string; filename: string; size: number; path: string };
  } | null>(null);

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

  // Reset chat and upload state dynamically when top brand toggle switches (System Spec dynamic context mapping)
  useEffect(() => {
    setMessages([]);
    setInput('');
    setUploadedFiles([]);
    setUploadError('');
    setUploadSuccess('');
  }, [clientId]);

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
          'x-client-id': clientId,
          'authorization': workspaceToken || ''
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

  // Drag and Drop File Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setUploadError('');
    setUploadSuccess('');

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File, ignoreMismatch = false) => {
    if (!user || !clientId) return;
    setUploadingFile(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("clientId", clientId);
    if (ignoreMismatch) {
      formData.append("ignoreMismatch", "true");
    }

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/upload-brand-file", {
        method: "POST",
        headers: {
          "x-firebase-token": token
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload file");
      }

      // Check for brand name mismatch
      if (data.status === "mismatch_detected") {
        setMismatchData({
          detectedBrand: data.detectedBrand,
          activeBrand: data.activeBrand,
          tempFile: data.tempFile
        });
        setShowMismatchModal(true);
        setUploadingFile(false);
        return;
      }

      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;

      setUploadedFiles(prev => [
        ...prev, 
        { name: file.name, size: sizeStr, path: data.file.path }
      ]);
      setUploadSuccess(`Asset "${file.name}" ingested successfully! Staged for Strategy & Copywriter nodes.`);
      
      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          content: `📥 **[Agency Manager Node]** Brand file **${file.name}** (${sizeStr}) uploaded and processed successfully. \n\nI have parsed the document guidelines and broadcasted the updated ruleset to the **Strategist**, **Creative Strategist**, and **Klaviyo Flow Architect** nodes. Staging handoff reports have been saved in our Master Ledger.\n\n* **Handoff Status:** Pending Human Design Team Action`
        }
      ]);
      
      setTimeout(() => setUploadSuccess(''), 5000);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "Failed to upload brand asset.");
    } finally {
      setUploadingFile(false);
    }
  };

  // Resolve Brand Assignment and Confirm Upload
  const handleResolveAssignment = async (targetClientId: string, targetClientName: string) => {
    if (!user || !mismatchData) return;
    setUploadingFile(true);
    setShowMismatchModal(false);

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/confirm-brand-file", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-firebase-token": token
        },
        body: JSON.stringify({
          clientId: targetClientId,
          originalname: mismatchData.tempFile.originalname,
          filename: mismatchData.tempFile.filename,
          size: mismatchData.tempFile.size,
          path: mismatchData.tempFile.path
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to confirm brand assignment");
      }

      const sizeStr = mismatchData.tempFile.size > 1024 * 1024 
        ? `${(mismatchData.tempFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(mismatchData.tempFile.size / 1024).toFixed(1)} KB`;

      setUploadedFiles(prev => [
        ...prev, 
        { name: mismatchData.tempFile.originalname, size: sizeStr, path: data.file.path }
      ]);
      setUploadSuccess(`Asset "${mismatchData.tempFile.originalname}" successfully assigned and ingested for "${targetClientName}"!`);
      
      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          content: `📥 **[Agency Manager Node]** Brand file **${mismatchData.tempFile.originalname}** successfully verified and routed to **${targetClientName}**'s guidelines cabinet. \n\nDynamic updates have been broadcasted across the active campaign queue for the selected account.\n\n* **Handoff Status:** Pending Human Design Team Action`
        }
      ]);

      setMismatchData(null);
      setTimeout(() => setUploadSuccess(''), 5000);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "Failed to assign brand asset.");
    } finally {
      setUploadingFile(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (!clientId) return null;

  return (
    <div className="flex flex-col h-full min-h-[550px] bg-white border border-slate-200/80 rounded-2xl overflow-hidden mt-2 relative">
      
      {/* Brand Mismatch Selector Modal */}
      {showMismatchModal && mismatchData && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/60">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h3 className="font-display font-bold text-white text-base">Brand Ingestion Mismatch</h3>
            </div>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              We parsed the guidelines inside <span className="text-indigo-400 font-mono font-semibold">"{mismatchData.tempFile.originalname}"</span> and detected reference parameters matching <strong className="text-white">"{mismatchData.detectedBrand}"</strong>. 
            </p>

            <div className="bg-white/50 rounded-xl p-3.5 border border-slate-850 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Detected Brand:</span>
                <span className="font-semibold text-amber-400">{mismatchData.detectedBrand}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Active Workspace:</span>
                <span className="font-semibold text-slate-600">{mismatchData.activeBrand}</span>
              </div>
            </div>

            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mt-1">Select Ingestion Destination:</p>
            
            {/* Brands grid */}
            <div className="grid gap-2 max-h-[160px] overflow-y-auto pr-1 hide-scrollbar">
              {clients.map(c => (
                <button
                  key={c.klaviyo_account_id}
                  onClick={() => handleResolveAssignment(c.klaviyo_account_id, c.company_name)}
                  className="w-full flex items-center justify-between p-2.5 bg-white/40 hover:bg-indigo-900/10 border border-slate-850 hover:border-indigo-500/20 text-slate-700 hover:text-white rounded-xl text-xs font-semibold text-left transition-all"
                >
                  <span>{c.company_name}</span>
                  <span className="text-[9px] text-indigo-400 font-mono px-2 py-0.5 bg-indigo-500/5 rounded border border-indigo-500/10">Select</span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-slate-200/60">
              <button
                onClick={() => handleResolveAssignment(clientId, mismatchData.activeBrand)}
                className="w-full py-2 bg-white hover:bg-slate-100 text-slate-500 hover:text-white border border-slate-200 rounded-xl text-[10.5px] font-bold transition-colors"
              >
                Force Ingest to Active Workspace ("{mismatchData.activeBrand}")
              </button>
              <button
                onClick={() => { setShowMismatchModal(false); setMismatchData(null); }}
                className="w-full py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 rounded-xl text-[10.5px] font-bold transition-colors"
              >
                Cancel Ingestion
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-5 py-4 border-b border-slate-200/60 bg-slate-50/30 flex flex-col gap-3">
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
                  : "bg-slate-50/70 text-slate-500 hover:text-slate-800 border-slate-200/50 hover:border-slate-300/60 hover:bg-slate-100"
              )}
            >
              {agent === 'Autonomous Agent Team' ? '🤖 Team Collaboration' : agent}
            </button>
          ))}
        </div>
      </div>
      
      {/* Brand Asset Drag & Drop File Dropper Area */}
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "mx-5 mt-4 p-4 border border-dashed rounded-xl transition-all duration-300 flex flex-col items-center justify-center relative overflow-hidden",
          dragActive 
            ? "border-indigo-400 bg-indigo-500/5 shadow-[0_0_15px_rgba(99,102,241,0.1)]" 
            : "border-slate-200 bg-slate-50/10 hover:border-slate-300 hover:bg-slate-50/20"
        )}
      >
        <input 
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
          accept=".pdf,.csv,.txt,.json,.md"
        />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            {uploadingFile ? (
              <Cpu className="w-5 h-5 text-indigo-400 animate-spin" />
            ) : (
              <UploadCloud className="w-5 h-5 text-slate-500" />
            )}
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold text-white">
              {uploadingFile ? "Processing brand intelligence..." : "Drop new brand guidelines or copywriting assets"}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Supports <code className="text-slate-500">PDF, CSV, TXT, JSON, MD</code> up to 25MB for Strategy & Copywriter nodes
            </p>
          </div>
          <button 
            type="button"
            onClick={triggerFileInput}
            disabled={uploadingFile}
            className="ml-4 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-slate-600 border border-slate-200 rounded-lg text-[10px] font-semibold transition-all cursor-pointer shrink-0"
          >
            Choose File
          </button>
        </div>

        {uploadError && (
          <div className="mt-3 text-[10px] text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 w-full">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{uploadError}</span>
          </div>
        )}

        {uploadSuccess && (
          <div className="mt-3 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 w-full">
            <Check className="w-3.5 h-3.5" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {uploadedFiles.length > 0 && (
          <div className="w-full mt-3.5 pt-3 border-t border-slate-900 flex flex-wrap gap-2">
            {uploadedFiles.map((file, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-2 bg-slate-50/60 border border-slate-200/80 px-2.5 py-1 rounded-lg text-[10px] text-slate-700 font-mono shadow-sm group"
              >
                <File className="w-3 h-3 text-indigo-400" />
                <span className="truncate max-w-[150px]" title={file.name}>{file.name}</span>
                <span className="text-slate-400">({file.size})</span>
                <a 
                  href={`/${file.path}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 font-semibold ml-1 hover:underline"
                >
                  View
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white/60" ref={scrollRef}>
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
                  : "bg-slate-50/40 text-slate-800 border border-slate-200/80 rounded-bl-none shadow-md"
              )}>
                {m.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-50/50 text-slate-500 border border-slate-200 rounded-xl rounded-bl-none px-4.5 py-3 text-sm max-w-[80%] flex items-center gap-2 shadow-inner">
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
              <span className="text-xs font-semibold text-slate-500 tracking-wide pl-1">Orchestrating 7-Agent collaboration mesh...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50/30 border-t border-slate-200/60 backdrop-blur-sm">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder={activeAgent === 'Autonomous Agent Team' ? "Ask the AI team about strategy, campaigns, or setup..." : "Discuss strategy with this account..."}
            className="flex-1 bg-white/80 border border-slate-200/80 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-600 focus:outline-none focus:border-slate-300 transition-colors"
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 bg-slate-50 hover:bg-slate-100 active:bg-white disabled:opacity-50 text-slate-700 border border-slate-200 hover:border-slate-300/60 rounded-xl text-sm font-semibold transition-all shadow"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
