
import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, ExternalLink, Clock, ChevronRight } from 'lucide-react';
import { fetchServiceSnapshot } from '../services/gemini';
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

export const Dashboard: React.FC<DashboardProps> = ({ clients, tasks, events, marketingStats }) => {
  const [calendarSummary, setCalendarSummary] = useState<string>('Syncing...');

  useEffect(() => {
    fetchServiceSnapshot('calendar').then(setCalendarSummary);
  }, []);

  const openSource = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="p-5 pb-24 h-full overflow-y-auto no-scrollbar bg-[#0b0c10] text-[#c5c6c7] font-sans">
      {/* HEADER */}
      <div className="border-b-2 border-[#66fcf1] pb-4 mb-8 flex justify-between items-center">
        <h1 className="text-2xl text-white uppercase tracking-[4px] font-light m-0">
          NorCal Command
        </h1>
        <span className="text-[#45a29e] font-mono text-sm animate-pulse flex items-center gap-2">
            ● ONLINE
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* PANEL: SEARCH LOGISTICS */}
        <div className="bg-[#1f2833] border-l-4 border-[#66fcf1] p-5 shadow-lg relative">
            <span className="font-mono text-[#66fcf1] text-sm uppercase tracking-[1.5px] mb-4 block">
                Search Logistics
            </span>
            
            {/* Status Row */}
            <div className="flex justify-between items-center mb-3 border-b border-[#333] pb-2">
                <div className="flex items-center text-white text-lg">
                    <span className="h-3 w-3 rounded-full bg-[#0f0] shadow-[0_0_5px_#0f0] mr-3"></span>
                    Traffic Signal
                </div>
                <span className="font-mono text-xl font-bold text-white">ACTIVE</span>
            </div>

            {/* Status Row */}
             <div className="flex justify-between items-center mb-3 border-b border-[#333] pb-2">
                <div className="flex items-center text-white text-lg">
                    <span className="h-3 w-3 rounded-full bg-[#ff0] shadow-[0_0_5px_#ff0] mr-3"></span>
                    Click-Thru Rate
                </div>
                <span className="font-mono text-xl font-bold text-white">2.1%</span>
            </div>

             {/* Links */}
            <button onClick={() => openSource('https://search.google.com/search-console')} className="w-full block bg-[#111] border border-[#66fcf1] text-[#66fcf1] py-3 text-center mt-4 uppercase tracking-[2px] text-sm hover:bg-[#66fcf1] hover:text-black transition-all">
                Search Console
            </button>
            <button onClick={() => openSource('https://analytics.google.com/')} className="w-full block bg-[#111] border border-[#66fcf1] text-[#66fcf1] py-3 text-center mt-2 uppercase tracking-[2px] text-sm hover:bg-[#66fcf1] hover:text-black transition-all">
                Google Analytics
            </button>
        </div>

        {/* PANEL: CRITICAL ACTIONS */}
        <div className="bg-[#1f2833] border-l-4 border-[#fc4445] p-5 shadow-lg">
            <span className="font-mono text-[#fc4445] text-sm uppercase tracking-[1.5px] mb-4 block">
                Critical Actions
            </span>

             {/* Intuit Alert */}
             <div className="flex justify-between items-center mb-3 border-b border-[#333] pb-2">
                <div className="flex items-center text-white text-lg">
                    <span className="h-3 w-3 rounded-full bg-[#f00] shadow-[0_0_5px_#f00] mr-3"></span>
                    Intuit Refund
                </div>
                <span className="font-mono text-xl font-bold text-white">$3,000</span>
            </div>

            {/* Mobile App Status */}
             <div className="flex justify-between items-center mb-3 border-b border-[#333] pb-2">
                <div className="flex items-center text-white text-lg">
                    <span className="h-3 w-3 rounded-full bg-[#0f0] shadow-[0_0_5px_#0f0] mr-3"></span>
                    Mobile App
                </div>
                <span className="font-mono text-xl font-bold text-white">DEPLOY READY</span>
            </div>

             <button onClick={() => openSource('https://play.google.com/console')} className="w-full block bg-[#111] border border-[#fc4445] text-[#fc4445] py-3 text-center mt-4 uppercase tracking-[2px] text-sm hover:bg-[#fc4445] hover:text-black transition-all">
                Launch Play Console
            </button>
             <button onClick={() => openSource('https://www.consumerfinance.gov/complaint/')} className="w-full block bg-[#111] border border-[#fc4445] text-[#fc4445] py-3 text-center mt-2 uppercase tracking-[2px] text-sm hover:bg-[#fc4445] hover:text-black transition-all">
                File CFPB Complaint
            </button>
        </div>

        {/* PANEL: LIVE OPS (Keeping functionality but styling it) */}
        <div className="bg-[#1f2833] border-l-4 border-[#66fcf1] p-5 shadow-lg relative md:col-span-2">
            <span className="font-mono text-[#66fcf1] text-sm uppercase tracking-[1.5px] mb-4 block">
                Live Field Ops
            </span>
             
             <div className="bg-black/40 p-4 border border-[#333] rounded mb-4">
                <div className="flex items-center gap-3 text-white mb-2">
                    <Clock className="text-[#66fcf1]" size={18} />
                    <span className="font-mono text-sm">NEXT: {events[0]?.time || 'STANDBY'}</span>
                </div>
                <div className="text-[#c5c6c7] text-lg font-bold uppercase tracking-tight">
                    {events[0]?.clientName || 'No immediate missions.'}
                </div>
                <div className="text-sm text-[#45a29e] mt-1 font-mono">
                    {events[0]?.location}
                </div>
             </div>

            <div className="text-xs text-[#c5c6c7] font-mono border-t border-[#333] pt-3">
                <span className="text-[#66fcf1]">AI SYNC:</span> {calendarSummary}
            </div>

             <button onClick={() => openSource('https://calendar.google.com/calendar/r')} className="w-full block bg-[#111] border border-[#66fcf1] text-[#66fcf1] py-3 text-center mt-4 uppercase tracking-[2px] text-sm hover:bg-[#66fcf1] hover:text-black transition-all">
                Open Mission Schedule
            </button>
        </div>

      </div>
    </div>
  );
};