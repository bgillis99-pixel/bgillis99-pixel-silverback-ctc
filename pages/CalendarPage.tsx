
import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Plus, RefreshCw, ChevronLeft, ChevronRight, Navigation, Mic, ExternalLink, Globe, LayoutList, Check, CalendarPlus, X, Edit3 } from 'lucide-react';
import { CalendarEvent } from '../types';
import { parseSmartSchedule } from '../services/gemini';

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
  const [pendingEvent, setPendingEvent] = useState<CalendarEvent | null>(null);

  // Hardcoded ID provided by user
  const CALENDAR_ID = "cf3815c032af315ac1e822f307b062d2797fc5beaadcbb6c2ba5dbb3a8c9e831@group.calendar.google.com";
  const GOOGLE_EMBED_URL = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(CALENDAR_ID)}&ctz=America%2FLos_Angeles&mode=AGENDA&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=0&showCalendars=0&showTz=0`;

  // Helper to generate "Add to Google Calendar" link
  const getGoogleCalendarLink = (evt: CalendarEvent) => {
    try {
        // Parse the time (assuming format like "08:00 AM")
        const [timeStr, modifier] = evt.time.split(' ');
        let [hours, minutes] = timeStr.split(':').map(Number);
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;

        const startDateTime = new Date(evt.date);
        startDateTime.setHours(hours, minutes, 0);
        
        // Use durationMinutes or default to 60
        const duration = evt.durationMinutes || 60;
        const endDateTime = new Date(startDateTime.getTime() + duration * 60 * 1000);

        const formatDate = (date: Date) => {
            return date.toISOString().replace(/-|:|\.\d\d\d/g, "");
        };

        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: `[CTC] ${evt.title}`,
            details: `Client: ${evt.clientName}\nNotes: ${evt.notes || 'No extra notes.'}\n\nManaged by VEARA AI Assistant\nCalendar ID: ${CALENDAR_ID}`,
            location: evt.location,
            dates: `${formatDate(startDateTime)}/${formatDate(endDateTime)}`,
            // This attempts to hint at the specific calendar, though action=TEMPLATE usually defaults to primary
            cid: CALENDAR_ID 
        });

        return `https://calendar.google.com/calendar/render?${params.toString()}`;
    } catch (e) {
        console.error("Link generation failed", e);
        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(evt.title)}`;
    }
  };

  const handleSyncToGoogle = (evt: CalendarEvent) => {
    const url = getGoogleCalendarLink(evt);
    window.open(url, '_blank');
    setSyncedEvents(prev => new Set(prev).add(evt.id));
  };

  const handleSmartAdd = async () => {
    if (!naturalInput.trim()) return;
    setIsProcessing(true);
    try {
      const data = await parseSmartSchedule(naturalInput);
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        ...data,
        durationMinutes: data.durationMinutes || 60
      };
      // Show confirmation modal instead of adding directly
      setPendingEvent(newEvent);
      setNaturalInput('');
      setShowInput(false);
    } catch (e) {
      alert("Could not understand schedule request. Try: 'Meeting with Yandell tomorrow at 8am'");
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmPendingEvent = () => {
      if (!pendingEvent) return;
      setEvents(prev => [...prev, pendingEvent].sort((a,b) => a.time.localeCompare(b.time)));
      
      if (window.confirm(`Event added to CRM: "${pendingEvent.title}".\n\nSync to your primary Google Calendar (${CALENDAR_ID}) now?`)) {
          handleSyncToGoogle(pendingEvent);
      }
      setPendingEvent(null);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-20 relative">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm border-b border-slate-200 z-10">
        <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="text-blue-600" size={24} /> Schedule
            </h1>
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowInput(!showInput)}
                    className="bg-blue-600 text-white p-2 rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition-transform flex items-center gap-2 px-3"
                >
                    <Plus size={18} /> <span className="text-xs font-bold whitespace-nowrap">Smart Add</span>
                </button>
            </div>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-lg mb-2">
            <button 
                onClick={() => setViewMode('crm')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-all ${viewMode === 'crm' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <LayoutList size={14} /> CRM Agenda
            </button>
            <button 
                onClick={() => setViewMode('google')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-all ${viewMode === 'google' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Globe size={14} /> Live Web View
            </button>
        </div>
        
        {/* Calendar ID Badge */}
        <div className="bg-slate-900 text-white rounded-lg p-3 flex items-center justify-between shadow-inner">
             <div className="flex items-center gap-2 overflow-hidden">
                <div className="p-1.5 bg-blue-500 rounded-md">
                    <CalendarPlus size={14} className="text-white" />
                </div>
                <div className="overflow-hidden">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Primary Target</p>
                    <p className="text-[10px] text-blue-400 truncate font-mono">{CALENDAR_ID}</p>
                </div>
            </div>
            <a 
                href="https://calendar.google.com/calendar/r" 
                target="_blank" 
                rel="noreferrer"
                className="shrink-0 p-1.5 bg-slate-800 rounded text-slate-300 hover:bg-slate-700"
            >
                <ExternalLink size={14} />
            </a>
        </div>
      </div>

      {/* Smart Input */}
      {showInput && (
        <div className="bg-blue-50 p-4 border-b border-blue-100 animate-in slide-in-from-top">
            <label className="text-xs font-bold text-blue-800 mb-1 block">Quick Add (Natural Language)</label>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    placeholder="e.g. 'Test for Yandell at 9am tomorrow for 2 hours'"
                    className="flex-1 p-3 rounded-lg border border-blue-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={naturalInput}
                    onChange={(e) => setNaturalInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSmartAdd()}
                />
                <button 
                    onClick={handleSmartAdd}
                    disabled={isProcessing}
                    className="bg-blue-600 text-white px-4 rounded-lg font-bold text-sm disabled:opacity-50"
                >
                    {isProcessing ? "..." : "Add"}
                </button>
            </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative bg-white">
        {viewMode === 'google' ? (
             <div className="w-full h-full">
                 <iframe 
                    src={GOOGLE_EMBED_URL} 
                    style={{border: 0}} 
                    width="100%" 
                    height="100%" 
                    title="Google Calendar"
                ></iframe>
             </div>
        ) : (
            <div className="h-full overflow-y-auto p-4 space-y-4 pb-safe no-scrollbar">
                {/* Date Navigator */}
                <div className="flex items-center justify-between px-2 pb-2">
                    <button className="text-slate-400 hover:text-slate-600"><ChevronLeft /></button>
                    <div className="text-center">
                        <h2 className="text-lg font-bold text-slate-800">Tomorrow's Routes</h2>
                        <p className="text-xs text-slate-500 font-mono">{new Date(Date.now() + 86400000).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                    </div>
                    <button className="text-slate-400 hover:text-slate-600"><ChevronRight /></button>
                </div>

                {events.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar size={64} className="mx-auto mb-4 text-slate-200"/>
                        <p className="text-slate-400 font-medium">No routes scheduled for tomorrow.</p>
                        <button onClick={() => setShowInput(true)} className="mt-4 text-blue-600 text-sm font-bold underline">Add your first job</button>
                    </div>
                ) : (
                    events.map((evt) => (
                        <div key={evt.id} className="relative pl-6">
                            {/* Time Line Decorator */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-100 rounded-full"></div>
                            <div className="absolute left-[-4px] top-8 w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-sm"></div>
                            
                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all active:scale-[0.98] group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
                                            <Clock size={16} />
                                        </div>
                                        <div>
                                            <span className="text-xl font-black text-slate-900 font-mono tracking-tighter block leading-none">{evt.time}</span>
                                            {evt.durationMinutes && <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{evt.durationMinutes} min</span>}
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={() => handleSyncToGoogle(evt)}
                                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all border shadow-sm ${
                                            syncedEvents.has(evt.id)
                                            ? 'bg-green-500 border-green-500 text-white'
                                            : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                                        }`}
                                    >
                                        {syncedEvents.has(evt.id) ? (
                                            <>
                                                <Check size={14} /> SYNCED
                                            </>
                                        ) : (
                                            <>
                                                <CalendarPlus size={14} /> ADD TO GOOGLE
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div className="space-y-1 mb-4">
                                    <h3 className="font-bold text-slate-800 text-lg leading-tight uppercase tracking-tight">{evt.clientName}</h3>
                                    <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                                        <MapPin size={14} className="text-blue-500" />
                                        <span className="font-medium">{evt.location}</span>
                                    </div>
                                </div>
                                
                                {evt.notes && (
                                    <div className="bg-slate-50 text-slate-600 text-xs p-3 rounded-xl mb-4 border border-slate-100 italic font-medium leading-relaxed">
                                        "{evt.notes}"
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                     <button className="bg-slate-900 text-white py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform">
                                        <Navigation size={16} /> START NAV
                                     </button>
                                     <button className="bg-white text-slate-800 border-2 border-slate-100 py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 active:bg-slate-50 active:scale-95 transition-transform">
                                        CRM DETAILS
                                     </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
                
                {/* Visual Free Slot */}
                <div className="relative pl-6 opacity-40 grayscale pointer-events-none">
                     <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-100 rounded-full border-dashed"></div>
                     <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 flex justify-between items-center">
                         <div>
                            <span className="text-slate-400 font-black text-lg block font-mono">NEXT SLOT</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Available Route</span>
                         </div>
                         <CalendarPlus size={24} className="text-slate-300" />
                     </div>
                </div>
            </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {pendingEvent && (
        <div className="absolute inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 animate-in slide-in-from-bottom-8">
            <div className="flex justify-between items-center">
               <h3 className="text-lg font-black text-slate-900 uppercase flex items-center gap-2">
                   <Edit3 size={18} className="text-blue-500" /> Confirm Event
               </h3>
               <button onClick={() => setPendingEvent(null)} className="text-slate-400 hover:text-red-500 transition-colors bg-slate-100 p-2 rounded-full"><X size={18}/></button>
            </div>
            
            <div className="space-y-3">
               <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Title</label>
                  <input 
                    value={pendingEvent.title} 
                    onChange={e => setPendingEvent({...pendingEvent, title: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
               <div className="grid grid-cols-2 gap-3">
                   <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Date</label>
                      <input 
                        type="date"
                        value={pendingEvent.date} 
                        onChange={e => setPendingEvent({...pendingEvent, date: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                   </div>
                   <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Time</label>
                      <input 
                        value={pendingEvent.time} 
                        onChange={e => setPendingEvent({...pendingEvent, time: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                   </div>
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Client</label>
                  <input 
                    value={pendingEvent.clientName} 
                    onChange={e => setPendingEvent({...pendingEvent, clientName: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Location</label>
                  <input 
                    value={pendingEvent.location} 
                    onChange={e => setPendingEvent({...pendingEvent, location: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Duration (min)</label>
                  <input 
                    type="number"
                    value={pendingEvent.durationMinutes || 60} 
                    onChange={e => setPendingEvent({...pendingEvent, durationMinutes: parseInt(e.target.value) || 60})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
            </div>

            <div className="flex gap-3 pt-2">
               <button onClick={() => setPendingEvent(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black uppercase text-xs rounded-xl hover:bg-slate-200 transition-colors">Cancel</button>
               <button onClick={confirmPendingEvent} className="flex-1 py-4 bg-blue-600 text-white font-black uppercase text-xs rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95">Confirm & Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};