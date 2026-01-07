
import React, { useState } from 'react';
import { Dashboard } from './pages/Dashboard';
import { CRM } from './pages/CRM';
import { Assistant } from './pages/Assistant';
import { Connectors } from './pages/Connectors';
import { CalendarPage } from './pages/CalendarPage';
import { NavBar } from './components/NavBar';
import { Client, Task, CalendarEvent, MarketingStat } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  
  // Real Leads from your June-Dec 2025 CSV
  const [clients, setClients] = useState<Client[]>([
    {
      id: 'ebc1',
      name: 'Miguel',
      company: 'Eastbay Concrete',
      email: '',
      phone: '(415) 933-0031',
      status: 'Non-Compliant',
      fleetSize: 1,
      lastContact: '2025-06-27',
      location: '1257 Armstrong Ave, San Francisco',
      city: 'San Francisco',
      notes: 'A+ Referral. SMS Template: Hi Miguel, Bryan from NorCal CARB Mobile. We tested your truck in June - it\'s due for retest.'
    },
    {
      id: 'sd1',
      name: 'Anthony',
      company: 'Sacramento Drilling',
      email: '',
      phone: '(916) 470-1496',
      status: 'Non-Compliant',
      fleetSize: 9,
      lastContact: '2025-06-28',
      location: '1143 Blumenfeld Dr, Sacramento',
      city: 'Sacramento',
      notes: 'HIGH PRIORITY. 9 trucks. Volume discount available.'
    },
    {
        id: 'tsl1',
        name: 'Office',
        company: 'TS&L Seed Company',
        email: '',
        phone: '',
        status: 'Compliant',
        fleetSize: 1,
        lastContact: '2025-12-22',
        location: 'California',
        notes: 'Test ID 1562536. VIN: 1HTMMAAM0CH435746. PASS.'
    }
  ]);

  // Updated Tasks based on Command Center HTML
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'alert1',
      title: 'INTUIT $3K HELD - DISPUTE',
      description: 'File BBB + CFPB complaints immediately. They must respond.',
      type: 'admin',
      status: 'pending',
      dueDate: '2025-12-27',
      priority: 'high',
      meta: { source: 'Command Center' }
    },
    {
      id: 'dev1',
      title: 'Android Play Store Deploy',
      description: 'Upload APK/AAB to Play Console. Store listing is ready.',
      type: 'admin',
      status: 'pending',
      dueDate: '2025-12-28',
      priority: 'high'
    },
    {
      id: 'stack1',
      title: 'Cancel Zapier',
      description: 'Duplicate cost. We use Make now.',
      type: 'admin',
      status: 'pending',
      dueDate: '2025-12-29',
      priority: 'medium'
    },
    {
      id: 'vin1',
      title: 'DUE NOW: 3ALACWDT9EDFN8826',
      description: 'Compliance deadline: 2025-12-28. Suggested: URGENT: Your truck compliance is due NOW.',
      type: 'compliance',
      status: 'pending',
      dueDate: '2025-12-28',
      priority: 'high',
      meta: { vin: '3ALACWDT9EDFN8826', daysUntil: 7 }
    }
  ]);

  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: 'e1', title: 'TS&L Seed Followup', time: '02:00 PM', date: '2025-12-27', clientName: 'TS&L Seed Company', location: 'Yolo County Site', notes: 'Verify certificate upload for VIN ...746' },
    { id: 'e2', title: 'L.A.D. Excavation OVI', time: '04:30 PM', date: '2025-12-27', clientName: 'L.A.D. Excavation Inc.', location: 'Sacramento Yard' }
  ]);

  // Updated Marketing Stats based on SEO Status in HTML
  const [marketingStats, setMarketingStats] = useState<MarketingStat[]>([
    { id: 'seo1', metric: 'SEO CTR', value: '< 2.0%', progress: 50, status: 'Needs Attention' }, // Target 4%
    { id: 'stack1', metric: 'Stack Cost', value: '$150/mo', progress: 85, status: 'On Track' },
  ]);

  const handleAskAssistant = (prompt: string) => {
    setAssistantPrompt(prompt);
    setActiveTab('assistant');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard clients={clients} tasks={tasks} setTasks={setTasks} events={events} techStack={[]} marketingStats={marketingStats} onAskAssistant={handleAskAssistant} />;
      case 'calendar':
        return <CalendarPage events={events} setEvents={setEvents} />;
      case 'crm':
        return <CRM clients={clients} setClients={setClients} tasks={tasks} setTasks={setTasks} events={events} />;
      case 'assistant':
        return <Assistant initialPrompt={assistantPrompt} onClearPrompt={() => setAssistantPrompt('')} />;
      case 'connectors':
        return <Connectors setClients={setClients} setTasks={setTasks} />;
      default:
        return <Dashboard clients={clients} tasks={tasks} setTasks={setTasks} events={events} techStack={[]} marketingStats={marketingStats} onAskAssistant={handleAskAssistant} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans">
      <main className="h-screen overflow-hidden flex flex-col">
        <div className="flex-1 overflow-hidden relative">
          {renderContent()}
        </div>
      </main>
      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default App;
    