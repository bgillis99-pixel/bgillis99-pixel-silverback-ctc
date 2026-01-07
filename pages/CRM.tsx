
import React, { useState } from 'react';
import { Phone, Mail, MapPin, Truck, Plus, Search, Calendar, CheckSquare, List, ShieldCheck, Loader2, ArrowUpDown, Filter, Map as MapIcon, ExternalLink, AlertTriangle, Clock, ChevronRight, CheckCircle2, Circle, AlertCircle, MinusCircle, MoreVertical } from 'lucide-react';
import { Client, Task, CalendarEvent } from '../types';
import { generateResponse, searchPlaces } from '../services/gemini';

interface CRMProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  events: CalendarEvent[];
}

export const CRM: React.FC<CRMProps> = ({ clients, setClients, tasks, setTasks, events }) => {
  const [view, setView] = useState<'clients' | 'tasks'>('clients');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Compliant' | 'Non-Compliant' | 'Pending Review'>('All');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  
  const [saferResults, setSaferResults] = useState<Record<string, string>>({});
  const [loadingSafer, setLoadingSafer] = useState<string | null>(null);

  // Maps state
  const [mapLinks, setMapLinks] = useState<Record<string, {uri: string, title: string}[]>>({});
  const [loadingMap, setLoadingMap] = useState<string | null>(null);

  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = taskPriorityFilter === 'all' || t.priority === taskPriorityFilter;
    return matchesSearch && matchesPriority;
  }).sort((a, b) => {
    // Sort high priority to top by default
    const pMap = { high: 0, medium: 1, low: 2 };
    return pMap[a.priority] - pMap[b.priority];
  });

  const toggleTaskStatus = (taskId: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t
    ));
  };

  const cyclePriority = (taskId: string) => {
    const priorities: Task['priority'][] = ['low', 'medium', 'high'];
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const currentIndex = priorities.indexOf(t.priority);
        const nextIndex = (currentIndex + 1) % priorities.length;
        return { ...t, priority: priorities[nextIndex] };
      }
      return t;
    }));
  };

  const checkSaferStatus = async (clientId: string, company: string) => {
    setLoadingSafer(clientId);
    try {
        const prompt = `Search the FMCSA SAFER System for DOT Number ${clientId} (${company}). Find the "Carrier Status", "Safety Rating", and number of power units. Return a concise summary.`;
        const result = await generateResponse(prompt, undefined, true);
        setSaferResults(prev => ({...prev, [clientId]: result}));
    } catch (e) {
         setSaferResults(prev => ({...prev, [clientId]: "SAFER Report: Error accessing database."}));
    } finally {
        setLoadingSafer(null);
    }
  };

  const verifyLocation = async (client: Client) => {
    setLoadingMap(client.id);
    try {
      const query = `Find the exact Google Maps location for ${client.company} in ${client.location || 'Northern California'}. Give me the official HQ address.`;
      const result = await searchPlaces(query);
      setMapLinks(prev => ({...prev, [client.id]: result.links}));
    } catch (e) {
      alert("Could not verify location.");
    } finally {
      setLoadingMap(null);
    }
  };

  const getPriorityConfig = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return { color: 'bg-red-100 text-red-700 border-red-200', icon: AlertCircle, label: 'High' };
      case 'medium': return { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Circle, label: 'Medium' };
      case 'low': return { color: 'bg-slate-100 text-slate-600 border-slate-200', icon: MinusCircle, label: 'Low' };
    }
  };

  const getClientEvents = (client: Client) => {
    return events.filter(e => 
      e.clientName.toLowerCase().includes(client.company.toLowerCase()) || 
      e.clientName.toLowerCase().includes(client.name.toLowerCase()) ||
      client.company.toLowerCase().includes(e.clientName.toLowerCase())
    ).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return (
    <div className="p-4 pb-24 h-full flex flex-col no-scrollbar">
       <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            {view === 'clients' ? 'FLEETS' : 'TASKS'}
        </h1>
        <div className="flex gap-2">
            <div className="bg-slate-200 rounded-xl p-1 flex">
                <button onClick={() => setView('clients')} className={`p-2.5 rounded-lg transition-all ${view === 'clients' ? 'bg-white shadow-sm' : 'text-slate-500'}`}><List size={18} /></button>
                <button onClick={() => setView('tasks')} className={`p-2.5 rounded-lg transition-all ${view === 'tasks' ? 'bg-white shadow-sm' : 'text-slate-500'}`}><CheckSquare size={18} /></button>
            </div>
            <button className="bg-blue-600 text-white p-3 rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all"><Plus size={20} /></button>
        </div>
      </div>

      {/* SEARCH AND QUICK FILTERS */}
      <div className="space-y-4 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={view === 'clients' ? "Search 41,097 records..." : "Search tasks..."}
            className="w-full pl-11 pr-4 py-4 bg-white rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {view === 'clients' ? (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['All', 'Non-Compliant', 'Pending Review', 'Compliant'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap border transition-all ${
                  statusFilter === status 
                    ? status === 'Non-Compliant' ? 'bg-red-600 border-red-600 text-white shadow-md' : 'bg-slate-900 border-slate-900 text-white shadow-md'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                {status === 'Non-Compliant' && <AlertTriangle size={12} className="inline mr-1 mb-0.5" />}
                {status.toUpperCase()}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
             {(['all', 'high', 'medium', 'low'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setTaskPriorityFilter(p)}
                className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap border transition-all ${
                  taskPriorityFilter === p 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pb-12">
        {view === 'clients' ? (
            filteredClients.length === 0 ? (
                <div className="text-center py-20">
                    <Search size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-bold">No fleets match your current filters.</p>
                </div>
            ) : (
                filteredClients.map((client) => {
                    const clientEvents = getClientEvents(client);
                    return (
                        <div key={client.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="flex justify-between items-start">
                            <div className="space-y-1">
                                <h3 className="text-lg font-black text-slate-900 leading-tight uppercase">{client.company}</h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">DOT: {client.usd_dot || client.id}</p>
                            </div>
                            <span className={`text-[10px] px-3 py-1.5 rounded-full font-black uppercase tracking-tighter ${
                                client.status === 'Compliant' ? 'bg-green-100 text-green-700' : 
                                client.status === 'Non-Compliant' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                            }`}>{client.status}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-50">
                            <div className="flex items-center gap-2 text-slate-600">
                                <Truck size={14} className="text-blue-500" />
                                <span className="text-xs font-bold uppercase tracking-tighter">{client.fleetSize} Vehicles</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                                <MapPin size={14} className="text-blue-500" />
                                <span className="text-xs font-bold uppercase tracking-tighter truncate">{client.city || 'NorCal'}</span>
                            </div>
                            </div>

                            {/* Map Verification Section */}
                            <div className="space-y-2">
                            {mapLinks[client.id] ? (
                                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 animate-in slide-in-from-bottom-2">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                                    <MapIcon size={10} /> Verified Maps Location
                                </p>
                                <div className="flex flex-col gap-1.5">
                                    {mapLinks[client.id].map((link, i) => (
                                        <a key={i} href={link.uri} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-100 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">
                                            <span className="truncate">{link.title}</span>
                                            <ExternalLink size={12} />
                                        </a>
                                    ))}
                                </div>
                                </div>
                            ) : (
                                <button 
                                onClick={() => verifyLocation(client)}
                                disabled={loadingMap === client.id}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-50 text-blue-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100 active:scale-[0.98]"
                                >
                                {loadingMap === client.id ? <Loader2 size={16} className="animate-spin" /> : <MapIcon size={16} />}
                                Verify HQ Location
                                </button>
                            )}
                            </div>

                            {/* Client Events Section */}
                            {clientEvents.length > 0 && (
                                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                                        <Calendar size={12} /> Upcoming Missions
                                    </h4>
                                    <div className="space-y-2">
                                        {clientEvents.map(evt => {
                                            const d = new Date(evt.date);
                                            return (
                                                <div key={evt.id} className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
                                                    <div className="bg-blue-600 text-white p-2 rounded-lg font-bold text-xs text-center min-w-[44px] flex flex-col justify-center leading-tight shadow-sm">
                                                        <span className="text-sm block">{d.getDate()}</span>
                                                        <span className="text-[8px] uppercase opacity-90">{d.toLocaleString('default', {month: 'short'})}</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-xs font-bold text-slate-900 truncate">{evt.title}</div>
                                                        <div className="text-[10px] text-slate-500 font-mono truncate">{evt.time} • {evt.location}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button onClick={() => checkSaferStatus(client.id, client.company)} className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
                                    <ShieldCheck size={16} /> SAFER
                                </button>
                                <a href={`tel:${client.phone}`} className={`p-3 rounded-xl transition-all active:scale-95 ${client.phone ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-slate-50 text-slate-300 pointer-events-none'}`}>
                                    <Phone size={20} />
                                </a>
                                <a href={`mailto:${client.email}`} className={`p-3 rounded-xl transition-all active:scale-95 ${client.email ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-slate-50 text-slate-300 pointer-events-none'}`}>
                                    <Mail size={20} />
                                </a>
                            </div>
                            
                            {saferResults[client.id] && (
                            <div className="bg-indigo-900 text-indigo-100 text-[11px] p-4 rounded-2xl border border-indigo-800 font-medium leading-relaxed italic">
                                {saferResults[client.id]}
                            </div>
                            )}
                        </div>
                    );
                })
            )
        ) : (
            filteredTasks.length === 0 ? (
                <div className="text-center py-20">
                    <CheckSquare size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-bold">No tasks found.</p>
                </div>
            ) : (
                filteredTasks.map((task) => {
                  const pConfig = getPriorityConfig(task.priority);
                  const Icon = pConfig.icon;
                  return (
                    <div key={task.id} className={`bg-white rounded-3xl p-5 shadow-sm border transition-all ${task.status === 'completed' ? 'opacity-60 grayscale' : 'border-slate-100'}`}>
                      <div className="flex items-start gap-3">
                         <button 
                            onClick={() => toggleTaskStatus(task.id)}
                            className={`mt-1 transition-all ${task.status === 'completed' ? 'text-green-500' : 'text-slate-300 hover:text-blue-500'}`}
                         >
                            {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                         </button>
                         <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                                <h3 className={`font-bold text-slate-900 leading-tight ${task.status === 'completed' ? 'line-through' : ''}`}>
                                    {task.title}
                                </h3>
                                <button onClick={() => cyclePriority(task.id)} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all active:scale-90 ${pConfig.color}`}>
                                    <Icon size={12} /> {pConfig.label}
                                </button>
                            </div>
                            {task.description && (
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                            )}
                            
                            <div className="mt-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-tighter bg-slate-50 px-2 py-1 rounded-md">
                                        <Clock size={12} /> {task.dueDate}
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-blue-500 uppercase tracking-tighter bg-blue-50 px-2 py-1 rounded-md">
                                        <ShieldCheck size={12} /> {task.type}
                                    </div>
                                </div>
                                <button className="p-2 text-slate-400 hover:text-slate-600">
                                    <MoreVertical size={16} />
                                </button>
                            </div>
                         </div>
                      </div>
                    </div>
                  );
                })
            )
        )}
      </div>
    </div>
  );
};
    