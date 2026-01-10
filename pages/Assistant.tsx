

import React, { useState, useRef, useEffect } from 'react';
import { Send, Radio, Zap, ShieldCheck, ShieldAlert, Copy, Check, Terminal, Cpu, Loader2, Activity, Wifi, Calendar, AlertCircle, Bot, ZapOff, Camera, Image as ImageIcon, X, Sparkles, Binary, BrainCircuit, Target, CloudLightning, Database, FileSearch, MessageSquareQuote, CreditCard, Wallet, DollarSign, FileCheck, Clock, Truck, MessageSquare, Map as MapIcon } from 'lucide-react';
import { startLiveSession, stopLiveSession } from '../services/liveClient';
import { generateResponse } from '../services/gemini';
import { ChatMessage, MessageRole, NeuralState, Client, Task, CalendarEvent } from '../types';
import { MILA_DNA_SYSTEM_PROMPT } from '../prompts/mila-dna';

interface AssistantProps {
  initialPrompt?: string;
  onClearPrompt?: () => void;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
}

export const Assistant: React.FC<AssistantProps> = ({ 
  initialPrompt, 
  onClearPrompt,
  clients,
  setClients,
  tasks,
  setTasks,
  events,
  setEvents
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [neuralState, setNeuralState] = useState<NeuralState>('IDLE');
  const [currentStep, setCurrentStep] = useState<string>('');
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'active' | 'error'>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [systemCalibrated, setSystemCalibrated] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string, mimeType: string } | null>(null);
  const [showSkillSheet, setShowSkillSheet] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const systemInstruction = MILA_DNA_SYSTEM_PROMPT;

  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      if (onClearPrompt) onClearPrompt();
      const upperPrompt = initialPrompt.toUpperCase();
      if (upperPrompt.includes("LAUNCH") || upperPrompt.includes("MILA:") || upperPrompt.includes("SCHEDULE")) {
        setTimeout(() => handleSendMessage(initialPrompt), 500);
      }
    }
    setTimeout(() => setSystemCalibrated(true), 1000);
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFunctionCall = (fc: any) => {
    console.log("MILA executing tool:", fc.name, fc.args);
    const args = fc.args;

    switch (fc.name) {
      case 'create_task':
        const newTask: Task = {
          id: `task_${Date.now()}`,
          title: args.title,
          description: args.description || '',
          priority: args.priority || 'medium',
          dueDate: args.dueDate || new Date().toISOString().split('T')[0],
          status: 'pending',
          type: 'admin'
        };
        setTasks(prev => [newTask, ...prev]);
        return `Uplink Success: Task "${args.title}" registered in Neural Ledger.`;

      case 'schedule_mission':
        const newEvent: CalendarEvent = {
          id: `evt_${Date.now()}`,
          clientName: args.clientName,
          title: `Mission: ${args.clientName}`,
          location: args.location || 'Sacramento Sector',
          time: args.time,
          date: args.date,
          priority: 'high'
        };
        setEvents(prev => [newEvent, ...prev]);
        return `Uplink Success: Mission for ${args.clientName} scheduled for ${args.date} at ${args.time}.`;

      case 'update_client_compliance':
        setClients(prev => prev.map(c => 
          c.id === args.clientId ? { ...c, status: args.status } : c
        ));
        return `Uplink Success: Client ${args.clientId} compliance status adjusted to ${args.status}.`;

      case 'open_navigation':
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(args.destination)}`;
        window.open(url, '_blank');
        return `Uplink Success: Navigation systems engaged for ${args.destination}. Routing now.`;

      default:
        return "Tool execution failed: Unknown function.";
    }
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = (textOverride || inputText).trim();
    if ((!textToSend && !selectedImage) || neuralState !== 'IDLE') return;

    // FIX: Conditionally enable search. Commands use function calling, other queries use search.
    // This prevents sending both function declarations and googleSearch, which is not allowed.
    const isCommand = textToSend.toLowerCase().startsWith("hey mila") || textToSend.toLowerCase().startsWith("MILA:");

    let processedPrompt = textToSend;
    if (isCommand) {
      processedPrompt = `[DROID_TRIGGER: LOGISTICS_OPS] ${textToSend}`;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: textToSend || (selectedImage ? "[Uplinked Visual Data]" : ""),
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    
    const imageToSend = selectedImage;
    setSelectedImage(null);

    // Provide context for the model to see current state
    const context = `
      CURRENT FLEETS: ${clients.map(c => `${c.company} (ID: ${c.id}, Status: ${c.status})`).join(', ')}
      CURRENT TASKS: ${tasks.map(t => t.title).join(', ')}
      SCHEDULED MISSIONS: ${events.map(e => `${e.clientName} at ${e.time}`).join(', ')}
    `;

    try {
      const response = await generateResponse(
        processedPrompt || "Analyze this visual data for Dr. Gillis.", 
        systemInstruction, 
        !isCommand, 
        (state, step) => {
          setNeuralState(state);
          if (step) setCurrentStep(step);
        },
        imageToSend ? { inlineData: imageToSend } : undefined,
        context
      );
      
      let finalResponseText = response.text;
      
      if (response.functionCalls && response.functionCalls.length > 0) {
        const results = response.functionCalls.map(handleFunctionCall);
        finalResponseText += `\n\n**Neural Action Executed:**\n${results.join('\n')}`;
      }

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: finalResponseText || "Neutral link verified. Standby.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.MODEL,
        text: "Neural Link Saturated. Stand by, Dr. Gillis.",
        timestamp: Date.now(),
        isError: true
      }]);
    } finally {
      setNeuralState('IDLE');
      setCurrentStep('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0c10] pb-20 overflow-hidden">
      <div className="bg-[#1f2833] shadow-2xl p-5 border-b border-[#66fcf1] flex justify-between items-center z-20">
        <div className="flex items-center gap-5">
           <div className="relative w-12 h-12 flex items-center justify-center">
              <div className={`absolute inset-0 rounded-full animate-ping opacity-30 ${neuralState !== 'IDLE' ? 'bg-[#fce181]' : 'bg-[#66fcf1]'}`}></div>
              <div 
                className={`relative w-10 h-10 bg-black rounded-full border-2 flex items-center justify-center transition-all duration-700 cursor-pointer ${neuralState !== 'IDLE' ? 'border-[#fce181] rotate-180 scale-110' : 'border-[#66fcf1]'}`}
                onClick={() => setShowSkillSheet(!showSkillSheet)}
              >
                  {showSkillSheet ? <X size={20} className="text-[#66fcf1]" /> : <Activity size={20} className={neuralState !== 'IDLE' ? 'text-[#fce181] animate-pulse' : 'text-[#66fcf1]'} />}
              </div>
           </div>
           <div>
              <h1 className="font-black text-base text-white tracking-tighter uppercase leading-none italic">MILA NEURAL LINK</h1>
              <div className="flex items-center gap-3 mt-1.5">
                 <div className={`w-2 h-2 rounded-full ${systemCalibrated ? 'bg-[#66fcf1] shadow-[0_0_8px_#66fcf1]' : 'bg-[#fc4445] animate-pulse'}`}></div>
                 <span className="text-[9px] font-black text-[#45a29e] uppercase tracking-[2px]">
                   {systemCalibrated ? (liveStatus === 'active' ? 'LIVE AUDIO ACTIVE' : 'BUFFER_ONLY_MODE') : 'Calibrating...'}
                 </span>
              </div>
           </div>
        </div>
        <button 
            onClick={() => {
              if (liveStatus === 'active') stopLiveSession();
              else startLiveSession(() => {}, (s) => setLiveStatus(s === 'connected' ? 'active' : 'idle'));
            }}
            className={`bg-black border p-3 rounded-2xl transition-all shadow-xl group ${liveStatus === 'active' ? 'border-[#fc4445] text-[#fc4445] scale-110' : 'border-[#66fcf1] text-[#66fcf1]'}`}
        >
            <Radio size={22} className={liveStatus === 'active' ? 'animate-pulse' : ''} />
        </button>
      </div>

      {showSkillSheet && (
        <div className="absolute inset-x-0 top-24 bottom-20 bg-[#0b0c10]/95 backdrop-blur-xl z-30 p-6 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
           <div className="flex items-center gap-3 mb-8">
              <Sparkles size={24} className="text-[#66fcf1]" />
              <h2 className="text-xl font-black text-white uppercase tracking-[4px]">Neural Capabilities</h2>
           </div>
           <div className="space-y-4">
              {[
                { title: "Task Orchestrator", detail: "Just ask to remind you and I'll add it to your ledger.", icon: Check, color: "#66fcf1" },
                { title: "Mission Schedular", detail: "Tell me a client and a time, I'll update the agenda.", icon: Calendar, color: "#fce181" },
                { title: "Nav Controller", detail: "I can trigger your GPS directly from this uplink.", icon: MapIcon, color: "#45a29e" },
                { title: "Orbital VIN Scanner", detail: "Vision-OCR parsing of CARB compliance certificates.", icon: Camera, color: "#fc4445" }
              ].map((skill, i) => (
                <div key={i} className="bg-[#1f2833] border border-[#333] p-5 rounded-3xl flex items-center gap-5 group hover:border-[#66fcf1] transition-all">
                   <div className="p-3 bg-black rounded-2xl border border-[#333]">
                      <skill.icon size={24} style={{ color: skill.color }} />
                   </div>
                   <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-widest">{skill.title}</h3>
                      <p className="text-[10px] text-[#45a29e] mt-1 font-bold uppercase tracking-tighter">{skill.detail}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar bg-gradient-to-b from-[#0b0c10] to-[#12141a]">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-10 opacity-60">
             <BrainCircuit size={72} className="text-[#45a29e] animate-pulse" />
             <div className="max-w-xs space-y-4">
                <p className="text-sm font-black text-white uppercase tracking-[8px]">Neural Buffer Active</p>
                <p className="text-[10px] text-[#45a29e] uppercase font-bold tracking-[3px] italic leading-relaxed">
                   Dr. Gillis, I am listening in the background.<br/>
                   Retest Logic Sync: 50 Day (Standard) / 280 Day (VNA).<br/>
                   <span className="text-[#66fcf1] font-mono">{currentTimeStr}</span>
                </p>
             </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`max-w-[94%] p-6 text-sm leading-relaxed shadow-2xl border rounded-[2rem] ${
              msg.role === MessageRole.USER 
                ? 'bg-[#1f2833] text-[#66fcf1] border-[#66fcf1]/40 font-bold font-mono' 
                : 'bg-[#111] text-[#c5c6c7] border-[#333] font-medium'
            }`}>
              <div className="space-y-4">
                 <div className="text-[14px] leading-relaxed" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#66fcf1] font-black tracking-tight italic">$1</strong>') }} />
                 <div className="flex justify-between items-center pt-4 border-t border-[#222]">
                    <div className="flex items-center gap-3 text-[9px] text-[#45a29e] font-mono tracking-widest uppercase">
                        {msg.role === MessageRole.USER ? 'Uplink' : <Bot size={14} className="text-[#66fcf1]" />} {msg.role === MessageRole.MODEL ? 'MILA v4.5' : 'Dr. Gillis'}
                    </div>
                    <button onClick={() => { navigator.clipboard.writeText(msg.text); setCopiedId(msg.id); setTimeout(() => setCopiedId(null), 2000); }} className="text-[#45a29e] hover:text-[#66fcf1] transition-all">
                       {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                 </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-5 bg-[#1f2833] border-t border-[#333] shadow-inner relative z-20">
         <div className="flex gap-3">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                  const base64 = (reader.result as string).split(',')[1];
                  setSelectedImage({ data: base64, mimeType: file.type });
                };
                reader.readAsDataURL(file);
              }
            }} />
            <button onClick={() => fileInputRef.current?.click()} className="bg-black border border-[#333] p-4 rounded-[1.5rem] text-[#45a29e] hover:text-[#66fcf1] shadow-xl"><Camera size={24} /></button>
            <div className="flex-1 relative">
               <input 
                 type="text"
                 disabled={neuralState !== 'IDLE'}
                 className="w-full bg-[#0b0c10] border-2 border-[#333] px-6 py-5 text-base font-bold text-white focus:border-[#66fcf1] focus:outline-none placeholder:text-[#45a29e] rounded-[2.5rem] disabled:opacity-50 transition-all shadow-2xl"
                 placeholder={neuralState === 'IDLE' ? "Message Buffer..." : "Neural processing..."}
                 value={inputText}
                 onChange={(e) => setInputText(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
               />
               <button onClick={() => handleSendMessage()} disabled={neuralState !== 'IDLE'} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#66fcf1] p-3 disabled:opacity-30"><Send size={24} /></button>
            </div>
         </div>
      </div>
    </div>
  );
};