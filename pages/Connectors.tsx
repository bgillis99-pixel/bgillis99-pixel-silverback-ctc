
import React, { useState, useEffect } from 'react';
import { 
  Smartphone, DollarSign, Globe, ExternalLink, Zap, ArrowRight, Wallet, Bot, 
  FileWarning, Terminal, ShoppingBag, Truck, Clipboard, Loader2, CheckCircle2, 
  LayoutDashboard, Database, Cpu, Mail, Calendar, MessageSquare, RefreshCw, 
  ZapOff, CreditCard, FileCheck, Activity, Link2, Wifi, AlertCircle, XCircle, 
  ShieldCheck, Play, Server, Command, HardDrive, BrainCircuit, Code2
} from 'lucide-react';
import { parseCTCContent } from '../services/gemini';
import { mockFinancialStream, getFinancialHealth } from '../services/connectors';
import { Client, Task, TechStackItem } from '../types';

interface ConnectorsProps {
  setClients?: React.Dispatch<React.SetStateAction<Client[]>>;
  setTasks?: React.Dispatch<React.SetStateAction<Task[]>>;
}

interface LogEntry {
  id: string;
  type: 'OK' | 'WARN' | 'LIVE' | 'INFO';
  message: string;
  timestamp: string;
}

const techStack: TechStackItem[] = [
  { id: 'db', component: 'Database', technology: 'Google Sheets (Master CRM)', cost: '$0', notes: 'Free unlimited reads/writes via AppSheet/Scripts', icon: Database, color: '#3b82f6' },
  { id: 'backend', component: 'Backend', technology: 'Google Apps Script', cost: '$0', notes: 'Free quotas are sufficient for 1k customers', icon: Cpu, color: '#10b981' },
  { id: 'hosting', component: 'App Hosting', technology: 'Firebase Hosting', cost: '$0', notes: 'Spark Plan covers 1GB storage/10GB transfer', icon: Server, color: '#f59e0b' },
  { id: 'automation', component: 'Automation', technology: 'Make.com (Critical Path)', cost: '$0-9/mo', notes: 'Offload simple logic to Apps Script to save Ops', icon: Zap, color: '#ef4444' },
  { id: 'ai', component: 'AI Brain', technology: 'Gemini 1.5 Pro (AI Studio)', cost: '$0', notes: 'Free tier for batch processing is sufficient', icon: BrainCircuit, color: '#a855f7' },
  { id: 'seo', component: 'SEO', technology: 'JSON-LD Schema', cost: '$0', notes: 'MILA generates the code, you paste it in', icon: Code2, color: '#66fcf1' }
];

export const Connectors: React.FC<ConnectorsProps> = ({ setClients, setTasks }) => {
  const health = getFinancialHealth();
  const [testingId, setTestingId] = useState<string | null>(null);
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, { status: 'success' | 'error', message: string }>>({});
  const [lastPulses, setLastPulses] = useState<Record<string, string>>({
    stripe: "1m ago",
    paypal: "12m ago",
    wave: "Just now",
    invoiceSimple: "45m ago"
  });

  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', type: 'OK', message: 'Uplink established: Wave scenario mk_104', timestamp: '14:20:01' },
    { id: '2', type: 'WARN', message: 'Latency spike in Invoice Simple webhook: 850ms detected', timestamp: '14:25:42' },
    { id: '3', type: 'OK', message: 'Synced 4 new transactions from PayPal ledger', timestamp: '14:30:15' },
    { id: '4', type: 'LIVE', message: 'Awaiting Stripe event stream...', timestamp: '14:32:00' }
  ]);

  // Simulate pulse updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastPulses(prev => ({
        ...prev,
        wave: "Just now",
        stripe: " < 1m ago"
      }));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const addLog = (type: LogEntry['type'], message: string) => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10));
  };

  const handleDriveSync = () => {
    if (isSyncingDrive) return;
    setIsSyncingDrive(true);
    addLog('INFO', 'Initiating Orbital Drive Sync: G-Cloud Sector 7...');
    
    setTimeout(() => {
      setIsSyncingDrive(false);
      addLog('OK', 'Drive Sync Complete: 14 New compliance certificates harvested.');
    }, 2500);
  };

  const handleTestConnection = (id: string, name: string) => {
    setTestingId(id);
    const newResults = { ...testResults };
    delete newResults[id];
    setTestResults(newResults);

    setTimeout(() => {
      setTestingId(null);
      if (id === 'mk_105') {
        setTestResults(prev => ({
          ...prev,
          [id]: { status: 'error', message: "Webhook Latency Spike (850ms). Retrying handshake..." }
        }));
        addLog('WARN', `Connection Failed: ${name} - Handshake Timeout.`);
      } else {
        setTestResults(prev => ({
          ...prev,
          [id]: { status: 'success', message: `${name} Uplink 100% Stable.` }
        }));
        addLog('OK', `Connection Success: ${name} telemetry validated.`);
      }
    }, 1500);
  };

  const platforms = [
    { label: "Stripe", id: 'stripe', status: health.stripe.status, sync: lastPulses.stripe, icon: CreditCard, color: "#66fcf1" },
    { label: "PayPal", id: 'paypal', status: health.paypal.status, sync: lastPulses.paypal, icon: Wallet, color: "#fce181" },
    { label: "Invoice Simple", id: 'invoiceSimple', status: health.invoiceSimple.status, sync: lastPulses.invoiceSimple, icon: FileCheck, color: "#fc4445" },
    { label: "Wave (QB Sync)", id: 'wave', status: health.wave.status, sync: lastPulses.wave, icon: DollarSign, color: "#45a29e" }
  ];

  const makeScenarios = [
    { id: 'mk_102', name: "Stripe Revenue Uplink", status: "Active", ops: 142, lastSync: "2m ago" },
    { id: 'mk_103', name: "PayPal Ledger Sync", status: "Active", ops: 89, lastSync: "12m ago" },
    { id: 'mk_104', name: "Wave Auto-Bookkeeper", status: "Active", ops: 450, lastSync: "Just now" },
    { id: 'mk_105', name: "Invoice Simple Webhook", status: "Warning", ops: 12, lastSync: "45m ago", error: "Handshake Timeout (E-104)" }
  ];

  return (
    <div className="p-4 pb-24 space-y-6 overflow-y-auto h-full no-scrollbar bg-[#0b0c10]">
      <header className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tighter uppercase leading-none italic">Orbital Links</h1>
            <p className="text-[10px] text-[#45a29e] font-black uppercase tracking-widest mt-1 italic">Make.com Nerve Center</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDriveSync}
              disabled={isSyncingDrive}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all active:scale-95 ${isSyncingDrive ? 'bg-[#66fcf1]/20 border-[#66fcf1] text-[#66fcf1]' : 'bg-[#1f2833] border-[#333] text-[#45a29e] hover:border-[#66fcf1] hover:text-[#66fcf1]'}`}
            >
              <RefreshCw size={16} className={isSyncingDrive ? 'animate-spin' : ''} />
              <span className="text-[10px] font-black uppercase tracking-widest">Drive Sync</span>
            </button>
            <div className="flex items-center gap-2 bg-[#1f2833] px-3 py-1.5 rounded-full border border-[#333]">
              <span className="text-[9px] font-mono text-[#66fcf1]">NEURAL_UPLINK: ACTIVE</span>
              <div className="w-2 h-2 bg-[#66fcf1] rounded-full animate-pulse shadow-[0_0_8px_#66fcf1]"></div>
            </div>
          </div>
      </header>
      
      {/* MISSION CONTROL STACK */}
      <section className="bg-[#1f2833] border border-[#333] rounded-[2.5rem] p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
           <h3 className="font-black text-white text-xs uppercase tracking-[4px] flex items-center gap-3">
              <HardDrive size={18} className="text-[#66fcf1]" /> Mission Control Stack // Cost Analysis
           </h3>
           <span className="text-[8px] font-mono text-[#45a29e] uppercase tracking-widest">Per 1000 Customers</span>
        </div>
        <div className="space-y-3">
          {techStack.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="bg-black/40 border border-[#333] p-4 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-[#1f2833] rounded-xl border border-white/5 shadow-lg">
                     <Icon size={20} style={{ color: item.color }} />
                  </div>
                  <div>
                    <p className="text-[12px] font-black text-white uppercase tracking-tight">{item.component}</p>
                    <p className="text-[10px] text-[#45a29e] font-medium italic">{item.technology}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-black text-[#66fcf1] font-mono tracking-tighter">{item.cost}</p>
                  <p className="text-[9px] text-[#45a29e] font-mono whitespace-nowrap">{item.notes}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* MAKE.COM SCENARIO HEALTH */}
      <section className="bg-[#1f2833] border border-[#66fcf1]/20 rounded-[2.5rem] p-6 shadow-2xl overflow-hidden relative">
        <div className="flex justify-between items-center mb-6">
           <h3 className="font-black text-white text-xs uppercase tracking-[4px] flex items-center gap-3">
              <Link2 size={18} className="text-[#66fcf1]" /> Make.com Scenario Health
           </h3>
           <span className="text-[8px] font-mono text-[#45a29e] uppercase tracking-widest">Live Flow Status</span>
        </div>
        
        <div className="grid grid-cols-1 gap-3">
          {makeScenarios.map((scenario) => (
            <div key={scenario.id} className="bg-black/40 border border-[#333] p-5 rounded-[2rem] flex flex-col gap-4 group hover:border-[#66fcf1]/50 transition-all overflow-hidden">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${scenario.status === 'Active' ? 'bg-[#66fcf1] animate-pulse shadow-[0_0_5px_#66fcf1]' : 'bg-[#fc4445] shadow-[0_0_5px_#fc4445]'}`}></div>
                  <div>
                    <p className="text-[12px] font-black text-white uppercase tracking-tight">{scenario.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-[9px] text-[#45a29e] font-bold uppercase tracking-tighter">Ops Today: {scenario.ops}</p>
                      <span className="text-[8px] text-[#333] font-mono">|</span>
                      <p className="text-[9px] font-mono text-[#66fcf1] uppercase">{scenario.lastSync}</p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => handleTestConnection(scenario.id, scenario.name)}
                  disabled={testingId === scenario.id}
                  className={`p-2 rounded-xl border border-[#333] transition-all flex items-center gap-2 group/btn ${testingId === scenario.id ? 'bg-[#66fcf1]/10 border-[#66fcf1]/50' : 'hover:border-[#66fcf1] hover:bg-[#66fcf1]/5'}`}
                >
                  {testingId === scenario.id ? (
                    <Loader2 size={14} className="animate-spin text-[#66fcf1]" />
                  ) : (
                    <Play size={14} className="text-[#45a29e] group-hover/btn:text-[#66fcf1]" />
                  )}
                  <span className="text-[9px] font-black text-white uppercase pr-1">Ping</span>
                </button>
              </div>

              {/* Status detail area */}
              {scenario.status === 'Warning' && !testResults[scenario.id] && (
                <div className="bg-[#fc4445]/5 border border-[#fc4445]/20 p-3 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={14} className="text-[#fc4445] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-[#fc4445] uppercase tracking-wider">Scenario Latency Detected</p>
                    <p className="text-[9px] text-[#c5c6c7] font-medium leading-relaxed italic">{scenario.error}</p>
                  </div>
                </div>
              )}

              {testResults[scenario.id] && (
                <div className={`p-3 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 border ${testResults[scenario.id].status === 'success' ? 'bg-[#66fcf1]/5 border-[#66fcf1]/20' : 'bg-[#fc4445]/5 border-[#fc4445]/20'}`}>
                   {testResults[scenario.id].status === 'success' ? (
                     <CheckCircle2 size={14} className="text-[#66fcf1] shrink-0 mt-0.5" />
                   ) : (
                     <XCircle size={14} className="text-[#fc4445] shrink-0 mt-0.5" />
                   )}
                   <div className="space-y-1">
                     <p className={`text-[10px] font-black uppercase tracking-wider ${testResults[scenario.id].status === 'success' ? 'text-[#66fcf1]' : 'text-[#fc4445]'}`}>
                       {testResults[scenario.id].status === 'success' ? 'Telemetry Nominal' : 'Diagnostic Error'}
                     </p>
                     <p className="text-[9px] text-[#c5c6c7] font-medium leading-relaxed">{testResults[scenario.id].message}</p>
                   </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONNECTION LOGS */}
      <section className="bg-[#1f2833] border border-[#333] rounded-[2.5rem] p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
           <h3 className="font-black text-white text-xs uppercase tracking-[4px] flex items-center gap-3">
              <Command size={18} className="text-[#66fcf1]" /> Connection Logs
          </h3>
          <button onClick={() => setLogs([])} className="text-[8px] font-mono text-[#45a29e] uppercase hover:text-[#66fcf1]">Clear Buffer</button>
        </div>
        <div className="bg-black/60 rounded-[1.5rem] p-4 font-mono text-[9px] border border-[#333] space-y-2 max-h-[150px] overflow-y-auto no-scrollbar">
           {logs.map((log) => (
             <div key={log.id} className="flex gap-2 animate-in fade-in slide-in-from-left-2">
               <span className="text-[#333]">{log.timestamp}</span>
               <span className={
                 log.type === 'OK' ? 'text-[#66fcf1]' : 
                 log.type === 'WARN' ? 'text-[#fc4445]' : 
                 log.type === 'LIVE' ? 'text-[#fce181] animate-pulse' : 
                 'text-[#45a29e]'
               }>[{log.type}]</span>
               <span className="text-[#c5c6c7]">{log.message}</span>
             </div>
           ))}
           {logs.length === 0 && <div className="text-[#333] italic text-center py-2">Buffer Empty</div>}
        </div>
      </section>

    </div>
  );
};