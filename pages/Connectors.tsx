import React, { useState } from 'react';
import { Smartphone, DollarSign, Globe, ExternalLink, Zap, ArrowRight, Wallet, Bot, FileWarning, Terminal, ShoppingBag, Truck, Clipboard, Loader2, CheckCircle2 } from 'lucide-react';
import { parseCTCContent } from '../services/gemini';
import { Client, Task } from '../types';

interface ConnectorsProps {
  setClients?: React.Dispatch<React.SetStateAction<Client[]>>;
  setTasks?: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const Connectors: React.FC<ConnectorsProps> = ({ setClients, setTasks }) => {
  const [ctcPasteContent, setCtcPasteContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importSummary, setImportSummary] = useState('');

  const handleCTCImport = async () => {
    if (!ctcPasteContent.trim() || !setClients || !setTasks) return;
    setIsProcessing(true);
    setImportStatus('idle');

    try {
      const result = await parseCTCContent(ctcPasteContent);
      
      let countClients = 0;
      let countTasks = 0;

      if (result.newClients && result.newClients.length > 0) {
        setClients(prev => {
          const newItems = result.newClients.map((c: any) => ({
             id: `ctc-${Date.now()}-${Math.random()}`,
             name: c.name || 'Unknown Driver',
             company: c.company || 'New Fleet',
             email: '',
             phone: '',
             status: (['Compliant', 'Non-Compliant', 'Pending Review'].includes(c.status) ? c.status : 'Pending Review') as 'Compliant' | 'Non-Compliant' | 'Pending Review',
             fleetSize: c.fleetSize || 1,
             lastContact: new Date().toISOString().split('T')[0],
             notes: c.notes || 'Imported from CTC Dashboard'
          }));
          return [...prev, ...newItems];
        });
        countClients = result.newClients.length;
      }

      if (result.newTasks && result.newTasks.length > 0) {
        setTasks(prev => {
           const newItems: Task[] = result.newTasks.map((t: any) => ({
             id: `task-${Date.now()}-${Math.random()}`,
             title: t.title || 'CTC Follow-up',
             description: t.description || 'Action item extracted from Clean Truck Check portal.',
             type: 'compliance',
             status: 'pending',
             dueDate: t.dueDate || new Date().toISOString().split('T')[0],
             priority: (['high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium') as 'high' | 'medium' | 'low'
           }));
           return [...prev, ...newItems];
        });
        countTasks = result.newTasks.length;
      }

      setImportSummary(`Successfully imported ${countClients} fleets and ${countTasks} tasks.`);
      setImportStatus('success');
      setCtcPasteContent('');
    } catch (e) {
      setImportStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const dailyActions = [
    { label: "Website", url: "https://norcalcarbmobile.com", icon: Globe, color: "bg-blue-600" },
    { label: "InvSimple", url: "https://invoicesimple.com", icon: FileWarning, color: "bg-slate-700" },
  ];

  const banking = [
    { label: "PayPal", url: "https://paypal.com/business", icon: DollarSign },
    { label: "Stripe", url: "https://dashboard.stripe.com", icon: ShoppingBag },
    { label: "BlueVine", url: "https://app.bluevine.com", icon: Wallet },
    { label: "Wave", url: "https://my.waveapps.com", icon: ActivityIcon },
  ];

  const aiStack = [
    { label: "Claude Max", url: "https://claude.ai", status: "Active", primary: true },
    { label: "Make", url: "https://make.com", status: "Active", primary: true },
    { label: "Grok", url: "https://x.com/i/grok", status: "Active" },
    { label: "AI Studio", url: "https://aistudio.google.com", status: "Active" },
    { label: "Squarespace", url: "https://squarespace.com", status: "Paid" },
    { label: "Search Console", url: "https://search.google.com/search-console", status: "Tool" },
  ];

  const deadStack = ["Zapier", "ChatGPT"];

  return (
    <div className="p-4 pb-24 space-y-6 overflow-y-auto h-full no-scrollbar bg-slate-50">
      <header>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">BRIDGE & TOOLS</h1>
          <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Integrations • Data Import</p>
      </header>

      {/* CTC PORTAL BRIDGE */}
      <section className="bg-green-600 rounded-3xl overflow-hidden shadow-xl text-white">
        <div className="p-5 border-b border-green-500">
             <div className="flex justify-between items-center mb-2">
                 <h3 className="font-black text-lg uppercase tracking-wider flex items-center gap-2">
                    <Truck size={24} className="text-white" /> Clean Truck Check
                </h3>
                <span className="bg-white/20 px-2 py-1 rounded text-[10px] font-bold uppercase">Official Portal</span>
             </div>
             <p className="text-xs text-green-100 font-medium">Manage fleet compliance, pay fees, and generate certificates.</p>
        </div>
        
        {/* Deep Links */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-green-700">
             <a href="https://cleantruckcheck.arb.ca.gov/" target="_blank" rel="noreferrer" className="bg-green-600 hover:bg-green-500 p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all">
                 <Zap size={20} />
                 <span className="text-xs font-black uppercase">Login / Dashboard</span>
             </a>
             <a href="https://cleantruckcheck.arb.ca.gov/" target="_blank" rel="noreferrer" className="bg-green-600 hover:bg-green-500 p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all">
                 <Smartphone size={20} />
                 <span className="text-xs font-black uppercase">Find A Van / VIN</span>
             </a>
        </div>

        {/* AI Import Tool */}
        <div className="p-4 bg-slate-900 text-slate-200">
            <div className="flex items-center gap-2 mb-3">
                <Bot size={16} className="text-green-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-green-400">CTC Data Bridge</span>
            </div>
            
            <div className="bg-slate-800 rounded-xl p-3 border border-slate-700">
                <textarea 
                    value={ctcPasteContent}
                    onChange={(e) => setCtcPasteContent(e.target.value)}
                    placeholder="Paste text from CTC dashboard here (Ctrl+V)... We will extract VINs and Statuses automatically."
                    className="w-full bg-slate-900/50 text-white text-xs p-3 rounded-lg border border-slate-700 focus:border-green-500 focus:outline-none min-h-[80px]"
                />
                <div className="flex justify-between items-center mt-3">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">
                        {isProcessing ? 'Analyzing...' : importStatus === 'success' ? importSummary : 'Ready to parse'}
                    </span>
                    <button 
                        onClick={handleCTCImport}
                        disabled={isProcessing || !ctcPasteContent}
                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${
                            importStatus === 'success' ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-500'
                        }`}
                    >
                        {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Clipboard size={14} />}
                        {importStatus === 'success' ? 'Imported' : 'Process Data'}
                    </button>
                </div>
            </div>
        </div>
      </section>

      {/* DAILY ACTIONS */}
      <section className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <Zap size={18} className="text-yellow-500" /> Quick Launch
            </h3>
        </div>
        <div className="p-3 grid grid-cols-1 gap-2">
            {dailyActions.map((link) => (
                <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 transition-all border border-slate-100 hover:border-blue-200">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${link.color}`}>
                            <link.icon size={16} className="text-white" />
                        </div>
                        <span className="font-bold text-slate-700 text-sm uppercase tracking-tight">{link.label}</span>
                    </div>
                    <ExternalLink size={14} className="text-slate-400" />
                </a>
            ))}
        </div>
      </section>

      {/* BANKING GRID */}
      <section className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
        <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-4 flex items-center gap-2">
            <DollarSign size={18} className="text-green-600" /> Banking & Invoicing
        </h3>
        <div className="grid grid-cols-2 gap-3">
            {banking.map((link) => (
                <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-blue-50 hover:border-blue-100 transition-all text-center gap-2">
                    <link.icon size={20} className="text-slate-600" />
                    <span className="text-xs font-black text-slate-800 uppercase tracking-tight">{link.label}</span>
                </a>
            ))}
        </div>
      </section>

      {/* AI & DEV STACK */}
      <section className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
             <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight flex items-center gap-2">
                <Bot size={18} className="text-purple-600" /> AI & Dev Stack
            </h3>
            <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-500">~$150/mo</span>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
             {aiStack.map((tool) => (
                 <a key={tool.label} href={tool.url} target="_blank" rel="noreferrer" className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide border flex items-center gap-1.5 transition-all ${
                     tool.primary ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-slate-50 text-slate-600 border-slate-100 hover:border-blue-200'
                 }`}>
                     {tool.label} <ExternalLink size={8} />
                 </a>
             ))}
        </div>
        
        <div className="pt-3 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Inactive / Dead</p>
            <div className="flex gap-2">
                {deadStack.map(name => (
                    <span key={name} className="px-2 py-1 bg-red-50 text-red-400 rounded-md text-[10px] font-bold uppercase line-through decoration-red-400">
                        {name}
                    </span>
                ))}
            </div>
        </div>
      </section>

      {/* URGENT COMPLAINTS */}
      <section className="bg-red-50 rounded-3xl p-5 border border-red-100">
        <h3 className="font-black text-red-700 text-sm uppercase tracking-tight mb-2 flex items-center gap-2">
            <FileWarning size={18} /> Complaints & Disputes
        </h3>
        <p className="text-xs text-red-600 mb-4 font-medium">Intuit holding $3K since July. CFPB complaints get results.</p>
        <div className="flex gap-2">
            <a href="https://www.consumerfinance.gov/complaint/" target="_blank" rel="noreferrer" className="flex-1 py-2 bg-red-600 text-white rounded-xl text-xs font-black uppercase text-center shadow-lg active:scale-95 transition-all">
                File CFPB
            </a>
            <a href="https://www.bbb.org/file-a-complaint" target="_blank" rel="noreferrer" className="flex-1 py-2 bg-white text-red-600 border border-red-200 rounded-xl text-xs font-black uppercase text-center active:scale-95 transition-all">
                File BBB
            </a>
        </div>
      </section>
    </div>
  );
};

// Simple Icon component for reuse
const ActivityIcon = ({ size, className }: { size: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
);