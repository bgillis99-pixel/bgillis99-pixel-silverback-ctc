
import React, { useState, useEffect } from 'react';
import { Dashboard } from './pages/Dashboard';
import { CRM } from './pages/CRM';
import { Assistant } from './pages/Assistant';
import { Connectors } from './pages/Connectors';
import { CalendarPage } from './pages/CalendarPage';
import { Files } from './pages/Files';
import { NavBar } from './components/NavBar';
import { InstallPrompt } from './components/InstallPrompt';
import { Client, Task, CalendarEvent, MarketingStat } from './types';
import { ShieldCheck, Cpu, Zap, Activity, HardDrive, MessageCircle } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  
  const [clients, setClients] = useState<Client[]>([
    {
      id: 'sac_drill_1',
      name: 'Anthony',
      company: 'Sacramento Drilling',
      phone: '(916) 470-1496',
      email: '',
      status: 'Non-Compliant',
      category: 'Customer',
      fleetSize: 9,
      lastContact: '2025-06-28',
      lastTestDate: '2025-06-28',
      retestDue: '2025-12-28',
      vehicleType: 'Standard',
      city: 'Sacramento',
      notes: '9 Trucks. NO contact noted.',
      location: 'Sacramento, CA'
    },
    {
      id: 'jd_moving_1',
      name: 'Mario/Tim',
      company: 'Johnson & Daly Moving',
      phone: '(415) 491-4444',
      email: 'mario@jdmovers.com',
      status: 'Compliant',
      category: 'Customer',
      fleetSize: 5,
      lastContact: '2025-06-30',
      lastTestDate: '2025-06-30',
      retestDue: '2025-12-30',
      vehicleType: 'Standard',
      city: 'San Rafael',
      notes: 'DONE. 5 Trucks.',
      location: 'San Rafael, CA'
    },
    {
      id: 'expo_1',
      name: 'Dr. Gillis Lead',
      company: 'Expo Furniture',
      phone: '(916) 484-7867',
      email: '',
      status: 'Non-Compliant',
      category: 'Lead',
      fleetSize: 3,
      lastContact: '2025-06-30',
      lastTestDate: '2025-06-30',
      retestDue: '2025-12-30',
      vehicleType: 'Standard',
      city: 'Sacramento',
      notes: '3 Trucks. SENT status.',
      location: 'Sacramento, CA'
    }
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'task_pp_recon',
      title: 'Dec 2025 PayPal Recon',
      description: 'Reconcile $7,178.52 in monthly payments against Invoice Simple drafts.',
      type: 'admin',
      status: 'pending',
      dueDate: '2026-01-15',
      priority: 'high'
    },
    {
      id: 'task_tesla',
      title: 'Tesla Lease Review',
      description: 'Audit 06/26 expense burst ($403.00) in Wave ledger.',
      type: 'admin',
      status: 'pending',
      dueDate: '2026-01-10',
      priority: 'medium'
    }
  ]);

  const [events, setEvents] = useState<CalendarEvent[]>([
    { 
      id: 'e2', 
      title: 'Sacramento Drilling Retest Mission', 
      time: '08:30 AM', 
      date: '2026-01-10', 
      clientName: 'Sacramento Drilling', 
      location: 'Sacramento, CA',
      priority: 'high'
    }
  ]);

  const [marketingStats, setMarketingStats] = useState<MarketingStat[]>([
    { id: 'seo1', metric: 'SEO CTR', value: '2.1%', progress: 52, status: 'On Track' },
    { id: 'stack1', metric: 'Revenue Potential', value: '$102k', progress: 15, status: 'On Track' },
  ]);

  const handleAskAssistant = (prompt?: string) => {
    if (prompt) {
      setAssistantPrompt(prompt);
      setActiveTab('assistant');
    } else {
      setActiveTab('assistant');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard clients={clients} tasks={tasks} setTasks={setTasks} events={events} techStack={[]} marketingStats={marketingStats} onAskAssistant={handleAskAssistant} />;
      case 'calendar':
        return <CalendarPage events={events} setEvents={setEvents} />;
      case 'crm':
        return <CRM clients={clients} setClients={setClients} tasks={tasks} setTasks={setTasks} events={events} onVoiceAssistant={(p) => handleAskAssistant(p)} />;
      case 'assistant':
        return <Assistant 
          initialPrompt={assistantPrompt} 
          onClearPrompt={() => setAssistantPrompt('')}
          clients={clients}
          setClients={setClients}
          tasks={tasks}
          setTasks={setTasks}
          events={events}
          setEvents={setEvents}
        />;
      case 'files':
        return <Files />;
      case 'connectors':
        return <Connectors setClients={setClients} setTasks={setTasks} />;
      default:
        return <Dashboard clients={clients} tasks={tasks} setTasks={setTasks} events={events} techStack={[]} marketingStats={marketingStats} onAskAssistant={handleAskAssistant} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans selection:bg-[#66fcf1] selection:text-black">
      <div className="fixed top-0 left-0 right-0 h-10 bg-[#1f2833] border-b border-[#333] z-[100] flex items-center justify-between px-4 backdrop-blur-md bg-opacity-80">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#66fcf1]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">NorCal HUD v4.5</span>
          </div>
          <div className="h-3 w-[1px] bg-[#333]"></div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <HardDrive size={10} className="text-[#45a29e]" />
              <span className="text-[8px] font-mono text-[#45a29e] uppercase">Drive: Link</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle size={10} className="text-[#25D366]" />
              <span className="text-[8px] font-mono text-[#25D366] uppercase">WhatsApp: Sync</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
             <Zap size={12} className="text-[#fce181]" />
             <span className="text-[9px] font-black text-[#fce181] uppercase tracking-tighter italic">DR. GILLIS // CONNECTED</span>
          </div>
        </div>
      </div>

      <main className="h-screen pt-10 overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-hidden relative">
          {renderContent()}
        </div>
      </main>
      <InstallPrompt />
      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default App;