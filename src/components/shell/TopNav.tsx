import React, { useState } from 'react';
import { 
  Search, Bell, Shield, ShieldAlert, Lock, Unlock, Sun, Moon, 
  ChevronDown, UserCheck, Key, Menu 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationCenter } from './NotificationCenter';
import { UserRole } from '../../types';

export const TopNav: React.FC = () => {
  const { 
    currentTab, 
    activeRole, 
    setActiveRole, 
    isAdminUnlocked, 
    setIsAdminUnlocked, 
    setIsAdminModalOpen,
    theme, 
    toggleTheme, 
    setIsCommandPaletteOpen,
    setIsSidebarCollapsed,
    notifications,
    employees
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read).length;

  const titleMap: Record<string, { title: string; category: string }> = {
    'dashboard': { title: 'Overview Dashboard', category: 'COMMAND CENTER' },
    'employees': { title: 'Employee Directory & Roster', category: 'WORKFORCE' },
    'attendance': { title: 'Attendance Command Center', category: 'WORKFORCE' },
    'leave': { title: 'Leave Requests & Approvals', category: 'WORKFORCE' },
    'devices': { title: 'Hardware Roster & Inventory', category: 'DEVICES' },
    'tracking': { title: 'Live GPS & Telemetry Tracking', category: 'DEVICES' },
    'device-assignment': { title: 'Device Allocation & Policy', category: 'DEVICES' },
    'security': { title: 'Security & Operations Center', category: 'SECURITY' },
    'audit-logs': { title: 'Audit Trail & Event Logs', category: 'SECURITY' },
    'reports': { title: 'Intelligence Reports & Metrics', category: 'ANALYTICS' },
    'analytics': { title: 'Performance & Workforce Analytics', category: 'ANALYTICS' },
    'employee-portal': { title: 'My Workspace Portal', category: 'EMPLOYEE' },
    'my-device': { title: 'My Assigned Hardware', category: 'EMPLOYEE' },
    'my-attendance': { title: 'My Attendance Logs', category: 'EMPLOYEE' },
    'settings': { title: 'Enterprise System Settings', category: 'ADMIN' },
  };

  const currentInfo = titleMap[currentTab] || { title: 'Command Center', category: 'WILDTRACK' };

  // Current active user representation based on role
  const currentUser = activeRole === 'Admin' 
    ? employees[0] 
    : activeRole === 'Manager' 
    ? employees[1] 
    : activeRole === 'HR' 
    ? employees[2] 
    : employees[3];

  return (
    <header className="h-16 bg-[#06101D] border-b border-[rgba(90,150,220,0.16)] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shrink-0">
      {/* Left Title & Breadcrumb & Mobile Menu Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsSidebarCollapsed(prev => !prev)}
          className="p-2 rounded-lg bg-[#071322] border border-[rgba(90,150,220,0.15)] text-[#94A3B8] hover:text-[#F8FAFC] lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#3B9CFF]">
            <span>WILDTRACK</span>
            <span>/</span>
            <span>{currentInfo.category}</span>
          </div>
          <h2 className="text-sm sm:text-base font-bold text-[#F8FAFC] tracking-tight truncate max-w-[160px] sm:max-w-xs md:max-w-none">
            {currentInfo.title}
          </h2>
        </div>
      </div>

      {/* Center Search Bar */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-xs bg-[#071322] border border-[rgba(90,150,220,0.18)] hover:border-[#3B9CFF]/50 rounded-xl text-[#94A3B8] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-[#64748B] group-hover:text-[#3B9CFF]" />
            <span>Search employees, devices, locations...</span>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-[#101F34] border border-[rgba(90,150,220,0.2)] text-[10px] font-mono text-[#64748B]">
            Ctrl + K
          </span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Admin Security Badge / Lock Trigger */}
        {activeRole === 'Admin' ? (
          <button
            onClick={() => {
              if (isAdminUnlocked) {
                setIsAdminUnlocked(false);
              } else {
                setIsAdminModalOpen(true);
              }
            }}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              isAdminUnlocked 
                ? 'bg-[#16C784]/10 text-[#16C784] border-[#16C784]/30 hover:bg-[#16C784]/20 shadow-[0_0_10px_rgba(22,199,132,0.2)]'
                : 'bg-[#FF4D5F]/10 text-[#FF4D5F] border-[#FF4D5F]/30 hover:bg-[#FF4D5F]/20 shadow-[0_0_10px_rgba(255,77,95,0.2)] animate-pulse'
            }`}
          >
            {isAdminUnlocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span className="uppercase tracking-wider text-[11px]">
              {isAdminUnlocked ? 'ADMIN SECURE' : 'ADMIN LOCKED'}
            </span>
          </button>
        ) : (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#101F34] border border-[rgba(90,150,220,0.2)] text-[#3B9CFF]">
            <Shield className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider text-[11px]">SYSTEM SECURE</span>
          </div>
        )}

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(prev => !prev)}
            className="relative p-2 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#3B9CFF]/40 transition-all cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1677FF] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_#1677FF]">
                {unreadNotifs}
              </span>
            )}
          </button>
          <NotificationCenter isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)] text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          title="Toggle Theme Mode"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-[#F5B942]" /> : <Moon className="w-4 h-4 text-[#3B9CFF]" />}
        </button>

        {/* Role Switcher & User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsRoleDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)] hover:border-[#3B9CFF]/40 transition-all cursor-pointer"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover border border-[#3B9CFF]/40"
            />
            <div className="hidden xl:block text-left">
              <div className="text-xs font-bold text-[#F8FAFC] leading-tight truncate max-w-[100px]">{currentUser.name}</div>
              <div className="text-[10px] font-semibold text-[#3B9CFF] uppercase tracking-wider">{activeRole}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {isRoleDropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsRoleDropdownOpen(false)} />
              <div className="absolute right-0 top-12 z-50 w-56 bg-[#0B1728] border border-[rgba(90,150,220,0.25)] rounded-2xl shadow-2xl p-2">
                <div className="p-2.5 border-b border-[rgba(90,150,220,0.12)] mb-1">
                  <div className="text-xs font-bold text-[#F8FAFC]">{currentUser.name}</div>
                  <div className="text-[10px] text-[#94A3B8]">{currentUser.email}</div>
                </div>

                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-2 py-1">
                  SWITCH ROLE (DEMO)
                </div>

                {(['Admin', 'Manager', 'HR', 'Employee'] as UserRole[]).map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      setActiveRole(role);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      activeRole === role
                        ? 'bg-[#1677FF] text-white font-bold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#101F34]'
                    }`}
                  >
                    <span>{role}</span>
                    {activeRole === role && <UserCheck className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
