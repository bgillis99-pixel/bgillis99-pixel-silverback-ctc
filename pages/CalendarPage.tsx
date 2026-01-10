
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Plus, RefreshCw, ChevronLeft, ChevronRight, Navigation, Globe, LayoutList, Check, CalendarPlus, X, Trash2, ShieldCheck, Zap, GripVertical, AlertCircle, Link, Unlink } from 'lucide-react';
import { CalendarEvent } from '../types';
import { parseSmartSchedule } from '../services/gemini';
import { fetchGoogleEvents, GCalEvent } from '../services/googleCalendar';

interface CalendarPageProps {
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({ events, setEvents }) => {
  const [naturalInput, setNaturalInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [viewMode, setViewMode] = useState<'crm' | 'google'>('crm');
  const [syncedEvents, setSyncedEvents] = useState<Set<string>>(new Set());
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  
  // Google API State
  const [googleEvents, setGoogleEvents] = useState<GCalEvent[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(localStorage.getItem('gcal_token'));

  useEffect(() => {
    if (viewMode === 'google' && accessToken) {
      handleSync();
    }
  }, [viewMode, accessToken]);

  const handleSync = async () => {
    if (!accessToken) return;
    setIsSyncing(true);
    try {
      const gEvents = await fetchGoogleEvents(accessToken);
      setGoogleEvents(gEvents);
    } catch (error) {
      console.error("MILA: Sync Failed", error);
      // If token expired, clear it
      setAccessToken(null);
      localStorage.removeItem('gcal_token');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnect = () => {
    // In a real production app, this triggers the OAuth2 flow.
    // Here we simulate the acquisition of a token or prompt for one.
    const mockToken = prompt("MILA: Enter Google OAuth Access Token for direct uplink (Jan 2026 Fair Use Protocol):");
    if (mockToken) {
      setAccessToken(mockToken);
      localStorage.setItem('gcal_token', mockToken);
    }
  };

  const handleDragStart = (id: string) => setDraggedEventId(id);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  
  const handleDrop = (targetId: string) => {
    if (!draggedEventId || draggedEventId === targetId) return;
    const newEvents = [...events];
    const dragIdx = newEvents.findIndex(e => e.id === draggedEventId);
    const dropIdx = newEvents.findIndex(e => e.id === targetId);
    const [item] = newEvents.splice(dragIdx, 1);
    newEvents.splice(dropIdx, 0, item);

    newEvents.forEach((evt, index) => {
      const percentile = (index / newEvents.length) * 100;
      if (percentile < 34) evt.priority = 'high';
      else if (percentile < 67) evt.priority = 'medium';
      else evt.priority = 'low';
    });

    setEvents(newEvents);
    setDraggedEventId(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0c10] pb-20 relative">
      <div className="bg-[#1f2833] p-4 border-b border-[#333] z-10">
        <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-black text-white tracking-widest uppercase flex items-center gap-2">
                <ShieldCheck size={20} className="text-[#66fcf1]" /> MILA OPS
            </h1>
            <div className="flex gap-2">
              <button 
                onClick={handleSync}
                className={`p-2.5 rounded-xl border border-[#333] transition-all ${isSyncing ? 'animate-spin text-[#66fcf1]' : 'text-[#45a29e]'}`}
              >
                <RefreshCw size={18} />
              </button>
              <button onClick={() => setShowInput(!showInput)} className="bg-[#66fcf1] text-black p-2.5 rounded-xl shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-all">
                  <Plus size={18} /> <span className="text-[10px] font-black uppercase">Schedule</span>
              </button>
            </div>
        </div>

        <div className="flex bg-[#0b0c10] p-1 rounded-xl border border-[#333]">
            <button onClick={() => setViewMode('crm')} className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase flex items-center justify-center gap-2 transition-all ${viewMode === 'crm' ? 'bg-[#66fcf1] text-black' : 'text-[#45a29e]'}`}>
                <LayoutList size={14} /> OPS AGENDA
            </button>
            <button onClick={() => setViewMode('google')} className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase flex items-center justify-center gap-2 transition-all ${viewMode === 'google' ? 'bg-[#66fcf1] text-black' : 'text-[#45a29e]'}`}>
                <Globe size={14} /> DIRECT G-CAL
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {viewMode === 'google' ? (
          <div className="space-y-4">
             {!accessToken ? (
               <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-6">
                  <Unlink size={48} className="text-[#fc4445] opacity-50" />
                  <div className="space-y-2">
                    <h2 className="text-white font-black uppercase tracking-widest text-sm">G-Cal Uplink Required</h2>
                    <p className="text-[10px] text-[#45a29e] uppercase font-bold tracking-tight">Direct API connection bypasses Zapier for sub-1s mission updates.</p>
                  </div>
                  <button 
                    onClick={handleConnect}
                    className="w-full py-4 bg-[#66fcf1] text-black rounded-2xl font-black uppercase text-[11px] tracking-[4px] shadow-[0_0_20px_#66fcf1]"
                  >
                    Authenticate Direct Link
                  </button>
               </div>
             ) : (
               <>
                 <div className="flex items-center justify-between px-2 mb-2">
                    <span className="text-[9px] font-mono text-[#66fcf1] uppercase flex items-center gap-2">
                      <Link size={12} /> Sync Status: 100% // Direct API
                    </span>
                    <button onClick={() => { setAccessToken(null); localStorage.removeItem('gcal_token'); }} className="text-[8px] text-[#fc4445] font-black uppercase tracking-widest">Disconnect</button>
                 </div>
                 {googleEvents.length === 0 && !isSyncing && (
                   <div className="text-center py-12 text-[#45a29e] uppercase font-bold text-[10px] tracking-widest">No Missions Logged in Primary G-Cal.</div>
                 )}
                 {googleEvents.map((gEvt) => (
                    <div key={gEvt.id} className="bg-[#1f2833] p-5 rounded-2xl border border-[#333] hover:border-[#66fcf1] transition-all">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <Clock size={16} className="text-[#fce181]" />
                                <span className="text-lg font-black text-white font-mono tracking-tighter">
                                  {gEvt.start.dateTime ? new Date(gEvt.start.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'ALL DAY'}
                                </span>
                            </div>
                            <span className="bg-black/40 text-[#66fcf1] px-2 py-1 rounded text-[8px] font-black border border-[#66fcf1]/30">G-CAL SOURCE</span>
                        </div>
                        <h3 className="font-black text-white text-base uppercase tracking-tight mb-1">{gEvt.summary}</h3>
                        {gEvt.location && (
                          <p className="text-[10px] text-[#45a29e] uppercase font-bold flex items-center gap-1 mb-3"><MapPin size={10} /> {gEvt.location}</p>
                        )}
                        <div className="flex gap-2">
                           <button className="flex-1 bg-white text-black py-2 rounded-xl text-[9px] font-black uppercase tracking-widest">Start Nav</button>
                           <button className="flex-1 bg-black text-[#66fcf1] py-2 rounded-xl text-[9px] font-black uppercase border border-[#66fcf1]/20">MILA Brief</button>
                        </div>
                    </div>
                 ))}
               </>
             )}
          </div>
        ) : (
            <div className="space-y-4">
                {events.map((evt) => (
                    <div 
                        key={evt.id} 
                        draggable
                        onDragStart={() => handleDragStart(evt.id)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(evt.id)}
                        className="relative pl-6 cursor-grab active:cursor-grabbing group"
                    >
                        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-full ${evt.priority === 'high' ? 'bg-[#fc4445]' : 'bg-[#1f2833]'}`}></div>
                        <div className={`absolute left-[-4px] top-8 w-3 h-3 rounded-full border-2 border-[#0b0c10] ${evt.priority === 'high' ? 'bg-[#fc4445] shadow-[0_0_10px_#fc4445]' : 'bg-[#66fcf1]'}`}></div>
                        
                        <div className={`bg-[#1f2833] p-5 rounded-2xl border transition-all ${draggedEventId === evt.id ? 'border-[#66fcf1] opacity-50' : 'border-[#333] group-hover:border-[#45a29e]'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <Clock size={16} className="text-[#66fcf1]" />
                                    <div className="flex flex-col">
                                        <span className="text-lg font-black text-white font-mono tracking-tighter leading-none">{evt.time}</span>
                                        <span className="text-[8px] text-[#45a29e] font-bold uppercase tracking-widest">{evt.priority || 'standard'} Priority</span>
                                    </div>
                                    <GripVertical size={16} className="text-[#333] ml-2 opacity-50" />
                                </div>
                                <button onClick={() => setSyncedEvents(prev => new Set(prev).add(evt.id))} className={`px-3 py-1.5 rounded-lg text-[8px] font-black border transition-all ${syncedEvents.has(evt.id) ? 'bg-[#45a29e] text-black border-[#45a29e]' : 'bg-black text-[#66fcf1] border-[#66fcf1]'}`}>
                                    {syncedEvents.has(evt.id) ? 'PUSHED' : 'SYNC TO CAL'}
                                </button>
                            </div>
                            <h3 className="font-black text-white text-lg uppercase tracking-tight mb-1">{evt.clientName}</h3>
                            <p className="text-[10px] text-[#45a29e] uppercase font-bold flex items-center gap-1 mb-4 truncate"><MapPin size={10} /> {evt.location}</p>
                            <div className="grid grid-cols-2 gap-2">
                                 <button className="bg-white text-black py-3 rounded-xl text-[9px] font-black uppercase tracking-widest active:scale-95 transition-all">Start Nav</button>
                                 <button className="bg-black text-white py-3 rounded-xl text-[9px] font-black uppercase border border-[#333] active:scale-95 transition-all">Briefing</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};
