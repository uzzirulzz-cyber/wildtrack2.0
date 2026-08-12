import React from 'react';
import { LayoutDashboard, Users, Laptop, Radio, MoreHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

export const BottomMobileNav: React.FC = () => {
  const { currentTab, setCurrentTab, setIsCommandPaletteOpen } = useApp();

  const navs: Array<{ id: NavTab; label: string; icon: any }> = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'devices', label: 'Devices', icon: Laptop },
    { id: 'tracking', label: 'Tracking', icon: Radio },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#06101D] border-t border-[rgba(90,150,220,0.18)] z-40 px-2 flex items-center justify-around">
      {navs.map(nav => {
        const Icon = nav.icon;
        const isActive = currentTab === nav.id;
        return (
          <button
            key={nav.id}
            onClick={() => setCurrentTab(nav.id)}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 gap-1 text-[10px] font-semibold transition-all cursor-pointer ${
              isActive ? 'text-[#3B9CFF]' : 'text-[#64748B]'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-[#3B9CFF]' : 'text-[#64748B]'}`} />
            <span>{nav.label}</span>
          </button>
        );
      })}
      
      <button
        onClick={() => setIsCommandPaletteOpen(true)}
        className="flex flex-col items-center justify-center min-w-[56px] py-1 gap-1 text-[10px] font-semibold text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
      >
        <MoreHorizontal className="w-5 h-5" />
        <span>More</span>
      </button>
    </div>
  );
};
