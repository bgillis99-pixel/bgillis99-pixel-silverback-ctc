
import React from 'react';
import { LayoutDashboard, Users, Mic, FileText, Calendar, Zap } from 'lucide-react';

interface NavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const NavBar: React.FC<NavBarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'CMD' },
    { id: 'calendar', icon: Calendar, label: 'OPS' },
    { id: 'assistant', icon: Mic, label: 'AI' },
    { id: 'crm', icon: Users, label: 'CRM' },
    { id: 'files', icon: FileText, label: 'FILES' },
    { id: 'connectors', icon: Zap, label: 'LINK' }, 
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#1f2833] border-t border-[#66fcf1] pb-safe z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${
                isActive ? 'text-[#66fcf1]' : 'text-[#45a29e] hover:text-[#66fcf1]'
              }`}
            >
              <div className={`${isActive && item.id === 'assistant' ? 'bg-[#66fcf1] text-black p-3 rounded-full -mt-8 shadow-[0_0_15px_#66fcf1] border-4 border-[#0b0c10]' : ''}`}>
                 <Icon size={item.id === 'assistant' && isActive ? 28 : 20} />
              </div>
              <span className={`text-[10px] mt-1 font-mono uppercase tracking-widest ${item.id === 'assistant' && isActive ? 'hidden' : 'block'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
