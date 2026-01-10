
import React, { useState, useEffect } from 'react';
import { Clock, Navigation, Zap, ShieldAlert, Activity, ShieldCheck, Terminal, Heart, AlertCircle, RefreshCw, Server, Send, LayoutGrid, Database, BarChart3, Truck, MessageSquare, ChevronRight, DollarSign, CreditCard, Wallet, FileCheck } from 'lucide-react';
import { Client, Task, CalendarEvent, MarketingStat } from '../types';

interface DashboardProps {
  clients: Client[];
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  events: CalendarEvent[];
  techStack: any[];
  marketingStats: MarketingStat[];
  onAskAssistant: (prompt: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ clients, tasks, events, marketingStats, onAskAssistant }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const formatDate = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();

  const nextMission = events[0];

  const handleNavigate = () => {
    if (!nextMission?.location) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(nextMission.location)}`;
    window.open(url, '_blank');
  };

  const droids = [
    { id: 'SCHEDULER', icon: Clock, label: 'Scheduler', prompt: 'MILA: Launch Scheduler. Scan Messenger for new mission targets.', color: '#66fcf1' },
    { id: 'INVOICER', icon: Send, label: 'Invoicer', prompt: 'MILA: Launch Invoicer. Sync mission costs to Invoice Simple.', color: '#fce181' },
    { id: 'BLASTER', icon: MessageSquare, label: 'Blaster', prompt: 'MILA: Launch Blaster. SMS retest reminders to database.', color: '#fc4445' },
    { id: 'REPORTER', icon: BarChart3, label: 'Reporter', prompt: 'MILA: Launch Reporter. Aggregate Stripe and PayPal for today.', color: '#45a29e' },
    { id: 'CLEANER', icon: Database, label: 'Cleaner', prompt: 'MILA: Launch Data Cleaner. Dedupe CSV and sync CRM.', color: '#c5c6c7' }
  ];

  return (
    <div className="p-4 pb-24 h-full overflow-y-auto no-scrollbar bg-[#0b0c10] text-[#c5c6c7]">
      {/* ORBITAL HEADER */}
      <div className="flex justify-between items-end mb-8 border-b border-[#1f2833] pb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-[8px] uppercase flex items-center gap-2">
            NORCAL HUD <Heart size={16} className="text-[#fc4445] animate-pulse fill-[#fc4445]" />
          </h1>
          <div className="flex items-center gap-3 mt-1">
             <span className="text-[10px] text-[#45a29e] font-black uppercase tracking-widest italic">DR. GILLIS // COMMAND_CENTER</span>
             <div className="h-1.5 w-1.5 bg-[#66fcf1] rounded-full shadow-[0_0_8px_#66fcf1]"></div>
             <span className="text-[10px] text-[#66fcf1] font-mono animate-pulse uppercase tracking-tighter">FINANCIAL_LINKS_ACTIVE</span>
          </div>
        </div>
        <div className="text-right font-mono">
          <div className="text-white font-black text-xl tracking-tighter">{formatTime(currentTime)}</div>
          <div className="text-[10px] text-[#45a29e] uppercase font-bold tracking-[3px]">{formatDate(currentTime)}</div>
        </div>
      </div>

      {/* DROID ORBITAL DOCK */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <LayoutGrid size={16} className="text-[#66fcf1]" />
            <h2 className="text-[11px] font-black text-white uppercase tracking-[5px]">Neural Droid Deployment</h2>
          </div>
          <span className="text-[9px] font-mono text-[#45a29e]">MAKE.COM_UPLINK: 100%</span>
        </div>
        <div className="grid grid-cols-5 gap-3">
          {droids.map((droid) => (
            <button 
              key={droid.id}
              onClick={() => onAskAssistant(droid.prompt)}
              className="flex flex-col items-center justify-center py-5 px-2 bg-[#1f2833] border border-[#333] rounded-[2rem] hover:border-[#66fcf1] transition-all group active:scale-90 shadow-xl"
            >
              <div className="p-2 rounded-full mb-3 group-hover:bg-[#66fcf1]/10 transition-colors">
                <droid.icon size={24} style={{ color: droid.color }} className="group-hover:scale-125 transition-transform" />
              </div>
              <span className="text-[8px] font-black uppercase text-[#45a29e] group-hover:text-white tracking-widest text-center">{droid.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* REVENUE QUAD-LINK */}
        <div className="bg-[#1f2833] border border-[#66fcf1]/20 rounded-[2.5rem] p-6 shadow-2xl relative overflow-hidden group col-span-1 md:col-span-2">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black text-[#66fcf1] uppercase tracking-[4px]">Financial Quad-Link HUD</h3>
              <Activity size={18} className="text-[#66fcf1] animate-pulse" />
           </div>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Stripe', value: '$1,420', icon: CreditCard, color: '#66fcf1', sub: 'Sales Today' },
                { label: 'PayPal', value: '$845', icon: Wallet, color: '#fce181', sub: 'Retainers' },
                { label: 'Invoice Simple', value: '3', icon: FileCheck, color: '#fc4445', sub: 'Open Invoices' },
                { label: 'Wave', value: '$4.2k', icon: DollarSign, color: '#45a29e', sub: 'Accounting' }
              ].map((plat, i) => (
                <div key={i} className="bg-black/40 p-5 rounded-[2rem] border border-[#333] hover:border-[#66fcf1] transition-all">
                   <div className="flex justify-between items-center mb-3">
                      <plat.icon size={16} style={{ color: plat.color }} />
                      <span className="text-[8px] font-mono text-[#45a29e]">SYNCED</span>
                   </div>
                   <div className="text-xl font-black text-white font-mono tracking-tighter">{plat.value}</div>
                   <div className="text-[9px] font-bold text-[#45a29e] uppercase tracking-widest mt-1">{plat.sub}</div>
                </div>
              ))}
           </div>
           <div className="mt-6 flex gap-3">
              <button onClick={() => onAskAssistant("MILA: Reconcile Stripe and Invoice Simple records.")} className="flex-1 py-4 bg-[#66fcf1] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg">Run Quad-Recon</button>
              <button onClick={() => onAskAssistant("MILA: Sync Wave bookkeeping with today's activity.")} className="flex-1 py-4 bg-black border border-[#333] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">Wave Sync</button>
           </div>
        </div>

        {/* MISSION TARGETING */}
        <div className="bg-[#1f2833] border border-[#333] rounded-[2.5rem] p-6 shadow-2xl relative overflow-hidden group">
          <div className="flex justify-between items-center mb-6 relative z-10">
             <h3 className="text-[10px] font-black text-white uppercase tracking-[4px]">Mission: {nextMission?.clientName || 'Standby'}</h3>
             <Navigation size={18} className="text-[#45a29e]" />
          </div>
          <div className="space-y-6 relative z-10">
            <div className="bg-black/60 p-6 rounded-[1.5rem] border border-[#333] backdrop-blur-xl">
              <div className="flex flex-col">
                  <span className="text-[9px] text-[#45a29e] uppercase font-bold tracking-widest">Target Loc</span>
                  <span className="text-[12px] text-white font-black uppercase truncate mt-1">{nextMission?.location || 'Awaiting Input'}</span>
              </div>
            </div>
            <button 
              onClick={handleNavigate}
              disabled={!nextMission}
              className="w-full bg-white text-black py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest active:scale-95 disabled:opacity-30 transition-all shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
            >
              Engage Nav
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
