
import React, { useState } from 'react';
import { Phone, Mail, MapPin, Truck, Plus, Search, Calendar, CheckSquare, List, ShieldCheck, Loader2, Filter, Map as MapIcon, ExternalLink, AlertCircle, Clock, CheckCircle2, MoreVertical, X, Users, Mic, GripVertical, PhoneForwarded, ShieldAlert, FileText, Sparkles, Navigation, Link as LinkIcon, Info, BellRing, History, Car } from 'lucide-react';
import { Client, Task, CalendarEvent } from '../types';
import { searchPlaces } from '../services/gemini';

interface CRMProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  events: CalendarEvent[];
  onVoiceAssistant?: (prompt?: string) => void;
}

export const CRM: React.FC<CRMProps> = ({ clients, setClients, tasks, setTasks, events, onVoiceAssistant }) => {
  const [view, setView] = useState<'clients' | 'tasks'>('clients');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [locationResult, setLocationResult] = useState<{text: string, links: any[], clientName: string} | null>(null);

  const filteredClients = clients.filter(c => 
    c.company.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const getReminderStatus = (client: Client) => {
    if (!client.lastTestDate) return { sent: false, label: 'No History' };
    const last = new Date(client.lastTestDate);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    
    const isSpecialty = client.vehicleType === 'Motorhome' || client.vehicleType === 'RV' || client.vehicleType === 'AG';
    const threshold = isSpecialty ? 280 : 50;
    
    return {
      sent: diffDays >= threshold,
      daysSince: diffDays,
      threshold,
      label: diffDays >= threshold ? 'Reminder Sent' : 'Queued'
    };
  };

  const handleQuickAction = (client: Client, action: 'call' | 'alert' | 'invoice') => {
    setActiveDropdownId(null);
    if (!onVoiceAssistant) return;
    let prompt = "";
    switch (action) {
      case 'call': prompt = `MILA: Schedule mission call for ${client.company}.`; break;
      case 'alert': prompt = `MILA: Send compliance blast to ${client.company} (${client.phone}).`; break;
      case 'invoice': prompt = `MILA: Draft $75 OBD Invoice for ${client.company}.`; break;
    }
    onVoiceAssistant(prompt);
  };

  const handleSearchLocation = async (client: Client) => {
    setIsSearchingLocation(true);
    try {
      const res = await searchPlaces(`Logistics for ${client.company} in ${client.city || 'Sacramento'}. Access for heavy trucks.`);
      setLocationResult({ ...res, clientName: client.company });
    } catch (e) { console.error(e); } finally { setIsSearchingLocation(false); }
  };

  return (
    <div className="p-4 pb-24 h-full flex flex-col no-scrollbar bg-[#0b0c10]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-white tracking-tight uppercase italic">{view === 'clients' ? 'FLEETS' : 'MISSIONS'}</h1>
        <div className="flex gap-2">
            <div className="bg-[#1f2833] rounded-xl p-1 flex border border-[#333]">
                <button onClick={() => setView('clients')} className={`p-2.5 rounded-lg ${view === 'clients' ? 'bg-[#66fcf1] text-black' : 'text-[#45a29e]'}`}><List size={18} /></button>
                <button onClick={() => setView('tasks')} className={`p-2.5 rounded-lg ${view === 'tasks' ? 'bg-[#66fcf1] text-black' : 'text-[#45a29e]'}`}><CheckSquare size={18} /></button>
            </div>
            <button className="bg-[#66fcf1] text-black p-3 rounded-xl"><Plus size={20} /></button>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#45a29e]" size={18} />
        <input 
          type="text" 
          placeholder="Search Leads & Customers..."
          className="w-full pl-11 pr-4 py-4 bg-[#1f2833] text-white rounded-2xl border border-[#333] focus:border-[#66fcf1] focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
        {view === 'clients' ? (
          filteredClients.map((client) => {
            const reminder = getReminderStatus(client);
            return (
              <div key={client.id} className="bg-[#1f2833] rounded-[2rem] p-6 border border-[#333] space-y-4 relative group">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-white uppercase tracking-tighter truncate max-w-[200px]">{client.company}</h3>
                    <p className="text-[#45a29e] text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                       <MapPin size={10} /> {client.city || 'CA Sector'} // {client.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                     <span className={`text-[9px] px-2 py-1 rounded font-black uppercase ${client.status === 'Compliant' ? 'bg-[#45a29e]/20 text-[#66fcf1]' : 'bg-[#fc4445]/20 text-[#fc4445]'}`}>
                         {client.status}
                     </span>
                     <button onClick={() => setActiveDropdownId(activeDropdownId === client.id ? null : client.id)} className="p-2 border border-[#333] rounded-lg text-[#c5c6c7]"><MoreVertical size={16} /></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/30 p-3 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-[#45a29e] uppercase tracking-widest mb-1">VIN / Mission ID</p>
                    <p className="text-[10px] text-white font-mono">{client.notes.match(/[A-Z0-9]{17}/)?.[0] || 'ORBITAL_UNK'}</p>
                  </div>
                  <div className="bg-black/30 p-3 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-[#45a29e] uppercase tracking-widest mb-1">Retest Cycle</p>
                    <p className="text-[10px] text-[#66fcf1] font-black uppercase">{client.vehicleType === 'Standard' ? '180 Day (Standard)' : '365 Day (VNA/RV)'}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-black/50 p-3 rounded-2xl border border-[#333]">
                   <div className="flex items-center gap-3">
                      <BellRing size={14} className={reminder.sent ? 'text-[#66fcf1]' : 'text-[#45a29e]'} />
                      <span className="text-[9px] font-black text-white uppercase tracking-widest">{reminder.label}</span>
                   </div>
                   <span className="text-[8px] font-mono text-[#45a29e] uppercase">Day {reminder.daysSince} / {reminder.threshold} Link-Sent</span>
                </div>

                <div className="flex gap-2">
                  <a href={`tel:${client.phone}`} className="flex-1 py-3 bg-[#0b0c10] border border-[#333] text-[#66fcf1] rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2">
                    <Phone size={14} /> Link Audio
                  </a>
                  <button onClick={() => handleSearchLocation(client)} className="p-3 bg-[#0b0c10] rounded-2xl border border-[#333] text-white"><MapIcon size={18} /></button>
                </div>

                {activeDropdownId === client.id && (
                  <div className="absolute right-6 top-16 w-52 bg-black border-2 border-[#66fcf1] rounded-[1.5rem] z-50 p-2 shadow-2xl animate-in fade-in zoom-in-95">
                    <button onClick={() => handleQuickAction(client, 'call')} className="w-full p-3 text-left hover:bg-[#66fcf1]/10 rounded-xl flex items-center gap-3"><PhoneForwarded size={14} className="text-[#66fcf1]"/><span className="text-[9px] font-black text-white uppercase">Follow-up Call</span></button>
                    <button onClick={() => handleQuickAction(client, 'alert')} className="w-full p-3 text-left hover:bg-[#66fcf1]/10 rounded-xl flex items-center gap-3"><ShieldAlert size={14} className="text-[#fc4445]"/><span className="text-[9px] font-black text-white uppercase">Retest Blast</span></button>
                    <button onClick={() => handleQuickAction(client, 'invoice')} className="w-full p-3 text-left hover:bg-[#66fcf1]/10 rounded-xl flex items-center gap-3"><FileText size={14} className="text-[#fce181]"/><span className="text-[9px] font-black text-white uppercase">Draft Invoice</span></button>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="bg-[#1f2833] p-5 rounded-3xl border border-[#333] flex items-center gap-4">
               <GripVertical size={16} className="text-[#333]" />
               <div className="flex-1">
                  <h3 className="text-sm font-black text-white uppercase">{task.title}</h3>
                  <p className="text-[10px] text-[#45a29e] mt-1">{task.description}</p>
               </div>
            </div>
          ))
        )}
      </div>

      {locationResult && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
           <div className="w-full max-w-sm bg-[#1f2833] border-2 border-[#66fcf1] rounded-[2.5rem] p-6 space-y-4">
              <div className="flex justify-between items-center">
                 <h2 className="text-[10px] font-black text-[#66fcf1] uppercase tracking-[4px]">Location Intel</h2>
                 <button onClick={() => setLocationResult(null)}><X size={20} className="text-[#45a29e]" /></button>
              </div>
              <p className="text-[12px] leading-relaxed text-[#c5c6c7] font-medium">{locationResult.text}</p>
              <div className="space-y-2">
                 {locationResult.links.map((l, i) => (
                   <a key={i} href={l.uri} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-[#333]">
                      <span className="text-[10px] font-bold text-white uppercase">{l.title || 'Google Maps'}</span>
                      <ExternalLink size={14} className="text-[#66fcf1]" />
                   </a>
                 ))}
              </div>
           </div>
        </div>
      )}

      <button onClick={() => onVoiceAssistant?.()} className="fixed bottom-24 right-6 bg-[#66fcf1] text-black p-5 rounded-full shadow-[0_0_20px_#66fcf1] border-4 border-[#0b0c10] active:scale-95 transition-all">
        <Mic size={28} />
      </button>
    </div>
  );
};
