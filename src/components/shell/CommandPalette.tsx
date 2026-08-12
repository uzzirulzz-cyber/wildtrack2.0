import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, User, Laptop, Calendar, ShieldCheck, FileText, Settings, ArrowRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, setCurrentTab, employees, devices } = useApp();
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsCommandPaletteOpen]);

  const navShortcuts: Array<{ label: string; tab: NavTab; category: string; icon: any }> = [
    { label: 'Overview Dashboard', tab: 'dashboard', category: 'Navigation', icon: Calendar },
    { label: 'Workforce Employees', tab: 'employees', category: 'Navigation', icon: User },
    { label: 'Live Device Tracking Map', tab: 'tracking', category: 'Navigation', icon: Laptop },
    { label: 'Hardware Roster Devices', tab: 'devices', category: 'Navigation', icon: Laptop },
    { label: 'Attendance Command Center', tab: 'attendance', category: 'Navigation', icon: Calendar },
    { label: 'Security & Audit Logs', tab: 'security', category: 'Navigation', icon: ShieldCheck },
    { label: 'Reports & Intelligence Analytics', tab: 'reports', category: 'Navigation', icon: FileText },
    { label: 'System Settings', tab: 'settings', category: 'Navigation', icon: Settings },
  ];

  const filteredNav = navShortcuts.filter(s => s.label.toLowerCase().includes(query.toLowerCase()));
  const filteredEmployees = employees.filter(e => e.name.toLowerCase().includes(query.toLowerCase()) || e.department.toLowerCase().includes(query.toLowerCase()));
  const filteredDevices = devices.filter(d => d.name.toLowerCase().includes(query.toLowerCase()) || d.serialNumber.toLowerCase().includes(query.toLowerCase()));

  const handleSelectNav = (tab: NavTab) => {
    setCurrentTab(tab);
    setIsCommandPaletteOpen(false);
    setQuery('');
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCommandPaletteOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="relative w-full max-w-xl bg-[#0B1728] border border-[rgba(90,150,220,0.25)] rounded-2xl shadow-2xl overflow-hidden z-10"
          >
            {/* Search Input Bar */}
            <div className="p-4 bg-[#071322] border-b border-[rgba(90,150,220,0.16)] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#3B9CFF]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search employees, devices, locations, modules... (CTRL + K)"
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none font-medium"
              />
              <button
                onClick={() => setIsCommandPaletteOpen(false)}
                className="p-1 rounded text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {/* Navigation Group */}
              {filteredNav.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-3 mb-1.5">
                    MODULES & VIEWS
                  </h4>
                  <div className="space-y-1">
                    {filteredNav.map(item => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.tab}
                          onClick={() => handleSelectNav(item.tab)}
                          className="w-full p-2.5 rounded-lg flex items-center justify-between text-left hover:bg-[#101F34] transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-4 h-4 text-[#3B9CFF]" />
                            <span className="text-xs font-semibold text-[#F8FAFC]">{item.label}</span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#3B9CFF] transition-transform group-hover:translate-x-1" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Employees Group */}
              {query && filteredEmployees.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-3 mb-1.5">
                    EMPLOYEES ({filteredEmployees.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredEmployees.map(emp => (
                      <button
                        key={emp.id}
                        onClick={() => {
                          setCurrentTab('employees');
                          setIsCommandPaletteOpen(false);
                        }}
                        className="w-full p-2.5 rounded-lg flex items-center justify-between text-left hover:bg-[#101F34] transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <img src={emp.avatar} alt={emp.name} className="w-6 h-6 rounded-full object-cover" />
                          <div>
                            <div className="text-xs font-semibold text-[#F8FAFC]">{emp.name}</div>
                            <div className="text-[10px] text-[#64748B]">{emp.department} • {emp.id}</div>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#1677FF]/20 text-[#3B9CFF] font-mono">
                          {emp.checkInStatus}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Devices Group */}
              {query && filteredDevices.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-3 mb-1.5">
                    HARDWARE DEVICES ({filteredDevices.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredDevices.map(dev => (
                      <button
                        key={dev.id}
                        onClick={() => {
                          setCurrentTab('devices');
                          setIsCommandPaletteOpen(false);
                        }}
                        className="w-full p-2.5 rounded-lg flex items-center justify-between text-left hover:bg-[#101F34] transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <Laptop className="w-4 h-4 text-[#22D3EE]" />
                          <div>
                            <div className="text-xs font-semibold text-[#F8FAFC]">{dev.name}</div>
                            <div className="text-[10px] text-[#64748B]">{dev.serialNumber} • {dev.assignedEmployeeName || 'Unassigned'}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[#94A3B8]">
                          {dev.battery}% BAT
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredNav.length === 0 && filteredEmployees.length === 0 && filteredDevices.length === 0 && (
                <div className="p-8 text-center text-xs text-[#64748B]">
                  No matching records or navigation routes found for "{query}".
                </div>
              )}
            </div>

            <div className="p-3 bg-[#071322] border-t border-[rgba(90,150,220,0.12)] flex items-center justify-between text-[10px] text-[#64748B] font-mono">
              <span>Use ARROW KEYS to navigate</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
