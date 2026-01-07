
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, StopCircle, Radio, Sparkles, MapPin, ExternalLink, Globe, Database, ShieldCheck, Search } from 'lucide-react';
import { startLiveSession, stopLiveSession } from '../services/liveClient';
import { generateResponse, searchPlaces } from '../services/gemini';
import { ChatMessage, MessageRole } from '../types';

const MASTER_PROFILE = `
IDENTITY: Bryan Gillis, CEO of NorCal CARB Mobile.
HQ: Oakland, CA.
BUSINESS: Mobile CARB compliance testing (OBD, Smoke, VIN verification).
STYLE: Direct, mobile-first, data-driven, "What would Elon Musk do?".
GOALS: 
- Revenue: $10-12k/mo. 
- Automation: 70-80% (using Make, Claude, Grok).
- SEO: Increase CTR from <2% to 4%.
CRITICAL ISSUES: 
- Intuit holding $3k (Need to file CFPB complaint).
- Android App needs deployment to Play Store.
CALENDAR ID: cf3815c032af315ac1e822f307b062d2797fc5beaadcbb6c2ba5dbb3a8c9e831@group.calendar.google.com
`;

interface AssistantProps {
  initialPrompt?: string;
  onClearPrompt?: () => void;
}

export const Assistant: React.FC<AssistantProps> = ({ initialPrompt, onClearPrompt }) => {
  const [mode, setMode] = useState<'chat' | 'live'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'active' | 'error'>('idle');
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      if (onClearPrompt) onClearPrompt();
    }
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, [initialPrompt, onClearPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: textToSend,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    try {
      const isMapQuery = /where|near|location|address|directions|map|find|truck stop|fuel/i.test(textToSend);
      
      let responseData;
      if (isMapQuery) {
        responseData = await searchPlaces(textToSend, userLocation || undefined);
      } else {
        const text = await generateResponse(textToSend, MASTER_PROFILE, true);
        responseData = { text, links: [] };
      }
      
      const modelMsg: ChatMessage & { mapsLinks?: { uri: string, title: string }[] } = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: responseData.text,
        timestamp: Date.now(),
        mapsLinks: (responseData as any).links 
      };
      setMessages(prev => [...prev, (modelMsg as any)]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.MODEL,
        text: "I hit a roadblock. Can you try that again?",
        timestamp: Date.now(),
        isError: true
      }]);
    }
  };

  const toggleLiveMode = async () => {
    if (liveStatus === 'active') {
      await stopLiveSession();
      setLiveStatus('idle');
    } else {
      setMode('live');
      setLiveStatus('connecting');
      await startLiveSession(
        () => {},
        (status) => {
          if (status === 'connected') setLiveStatus('active');
          else if (status === 'disconnected') { setLiveStatus('idle'); setMode('chat'); }
          else setLiveStatus('error');
        }
      );
    }
  };

  const renderMessageText = (msg: any) => {
    const parts = msg.text.split('---');
    const mainContent = parts[0];
    const recommendedPrompt = parts.length > 1 ? parts[1].replace('**Recommended Next Prompt:**', '').trim() : null;

    return (
      <div className="space-y-4">
        <div dangerouslySetInnerHTML={{ __html: mainContent.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
        
        {/* Source Attributions Block */}
        {(msg.mapsLinks && msg.mapsLinks.length > 0) && (
          <div className="space-y-2 mt-4 pt-4 border-t border-slate-700">
            <p className="text-[10px] font-black text-[#66fcf1] uppercase tracking-widest flex items-center gap-1.5">
              <Database size={10} /> Grounded Sources
            </p>
            <div className="grid grid-cols-1 gap-2">
              {msg.mapsLinks.map((link: any, i: number) => (
                <a 
                  key={i} 
                  href={link.uri} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 bg-[#1f2833] border border-[#333] rounded-xl hover:border-[#66fcf1] transition-all group shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#0b0c10] text-[#66fcf1] rounded-lg">
                      {link.uri.includes('google.com/maps') ? <MapPin size={14} /> : <Search size={14} />}
                    </div>
                    <span className="text-xs font-black text-[#c5c6c7] uppercase tracking-tight truncate max-w-[180px]">{link.title}</span>
                  </div>
                  <ExternalLink size={12} className="text-[#45a29e] group-hover:text-[#66fcf1]" />
                </a>
              ))}
            </div>
          </div>
        )}

        {recommendedPrompt && (
          <button 
            onClick={() => handleSendMessage(recommendedPrompt)}
            className="mt-2 bg-[#1f2833] border border-[#66fcf1] p-3 rounded-lg text-left group hover:bg-[#66fcf1] transition-all w-full"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#66fcf1] mb-1 uppercase tracking-wider group-hover:text-black">
              <Sparkles size={12} /> Suggested
            </div>
            <p className="text-sm text-[#c5c6c7] italic group-hover:text-black">"{recommendedPrompt}"</p>
          </button>
        )}
      </div>
    );
  };

  if (mode === 'live') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#0b0c10] text-white p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0c10] via-[#1f2833] to-[#0b0c10]"></div>
        <div className="z-10 flex flex-col items-center space-y-8">
           <div className={`relative flex items-center justify-center w-32 h-32 rounded-full border-4 transition-all duration-500 ${
             liveStatus === 'active' ? 'border-[#45a29e] shadow-[0_0_30px_rgba(69,162,158,0.5)]' : 'border-[#fc4445] animate-pulse'
           }`}>
              <Mic size={48} className={liveStatus === 'active' ? 'text-[#66fcf1]' : 'text-[#fc4445]'} />
           </div>
           <div className="text-center">
             <h2 className="text-2xl font-black uppercase tracking-tight">{liveStatus === 'active' ? 'Listening...' : 'Connecting...'}</h2>
             <p className="text-[#45a29e] mt-2 font-bold uppercase text-xs tracking-widest">Grounding to FMCSA & GSC...</p>
           </div>
           <button onClick={toggleLiveMode} className="mt-12 bg-[#fc4445] hover:bg-red-700 text-black px-8 py-4 rounded-none border border-red-500 font-black shadow-[0_0_15px_#fc4445] uppercase tracking-widest active:scale-95 transition-all">
             End Session
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#0b0c10] pb-20">
      <div className="bg-[#1f2833] shadow-lg p-4 border-b border-[#66fcf1] flex justify-between items-center z-10">
        <div>
           <h1 className="font-black text-lg text-[#66fcf1] flex items-center gap-2 uppercase tracking-tight font-mono">
             <Sparkles size={18} /> VEARA Assistant
           </h1>
           <p className="text-[10px] text-[#45a29e] font-bold uppercase tracking-widest flex items-center gap-1">
             <Globe size={10} /> Dec 27 Telemetry Active
           </p>
        </div>
        <button onClick={toggleLiveMode} className="flex items-center gap-2 bg-black border border-[#fc4445] text-[#fc4445] px-4 py-2 text-xs font-black uppercase tracking-widest shadow-[0_0_10px_rgba(252,68,69,0.3)] active:scale-95 transition-all hover:bg-[#fc4445] hover:text-black">
          <Radio size={14} /> Live
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        {messages.length === 0 && (
          <div className="p-8 text-center space-y-6 mt-12">
            <div className="p-6 bg-[#1f2833] border border-[#66fcf1] inline-block shadow-[0_0_15px_rgba(102,252,241,0.2)]">
               <ShieldCheck size={48} className="text-[#66fcf1] mx-auto" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black text-white tracking-widest uppercase">Ready for Routes?</h2>
              <p className="text-[#45a29e] text-sm max-w-[220px] mx-auto leading-relaxed font-bold uppercase tracking-tighter font-mono">
                "What is the status of Anthony's fleet in West Sac?"
              </p>
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 text-sm leading-relaxed shadow-lg border ${
              msg.role === MessageRole.USER 
                ? 'bg-[#1f2833] text-[#66fcf1] border-[#66fcf1] font-bold font-mono' 
                : 'bg-[#111] text-[#c5c6c7] border-[#333] font-medium'
            }`}>
              {msg.role === MessageRole.USER ? msg.text : renderMessageText(msg)}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-[#1f2833] border-t border-[#333]">
        <div className="flex gap-2">
          <input 
            type="text"
            className="flex-1 bg-[#0b0c10] border border-[#333] px-5 py-4 text-sm font-bold text-[#c5c6c7] focus:border-[#66fcf1] focus:outline-none placeholder:text-[#45a29e]"
            placeholder="Command NorCal Ops..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button 
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim()}
            className="bg-[#66fcf1] text-black p-4 hover:bg-[#45a29e] disabled:opacity-50 transition-all active:scale-95 shadow-lg font-black"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};