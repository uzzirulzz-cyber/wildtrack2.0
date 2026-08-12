import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, Users, Calendar, Clock, Laptop, Radio, Layers, 
  ShieldCheck, FileText, BarChart3, User, ShieldAlert, Settings, 
  ChevronLeft, ChevronRight, Lock, Unlock, Cpu, Activity 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

interface NavItem {
  id: NavTab;
  label: string;
  icon: any;
  adminOnly?: boolean;
}

interface NavGroup {
  groupLabel: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const { 
    currentTab, 
    setCurrentTab, 
    activeRole, 
    isSidebarCollapsed, 
    setIsSidebarCollapsed,
    isAdminUnlocked,
    setIsAdminModalOpen,
    setIsAdminUnlocked
  } = useApp();

  const allGroups: NavGroup[] = [
    {
      groupLabel: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ]
    },
    {
      groupLabel: 'WORKFORCE',
      items: [
        { id: 'employees', label: 'Employees', icon: Users },
        { id: 'attendance', label: 'Attendance', icon: Clock },
        { id: 'leave', label: 'Leave Requests', icon: Calendar },
      ]
    },
    {
      groupLabel: 'DEVICES',
      items: [
        { id: 'devices', label: 'Devices', icon: Laptop },
        { id: 'tracking', label: 'Live Tracking', icon: Radio },
        { id: 'device-assignment', label: 'Device Assignment', icon: Layers },
      ]
    },
    {
      groupLabel: 'SECURITY',
      items: [
        { id: 'security', label: 'Security Center', icon: ShieldCheck, adminOnly: true },
        { id: 'audit-logs', label: 'Audit Logs', icon: FileText, adminOnly: true },
      ]
    },
    {
      groupLabel: 'ANALYTICS',
      items: [
        { id: 'reports', label: 'Reports', icon: FileText },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      ]
    },
    {
      groupLabel: 'EMPLOYEE',
      items: [
        { id: 'employee-portal', label: 'My Portal', icon: User },
        { id: 'my-device', label: 'My Device', icon: Laptop },
        { id: 'my-attendance', label: 'My Attendance', icon: Clock },
      ]
    },
    {
      groupLabel: 'ADMIN',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
      ]
    }
  ];

  // Filter groups based on active role
  const visibleGroups = allGroups.map(group => {
    if (activeRole === 'Employee') {
      // Employees see Overview, Employee section, & basic tracking
      if (['OVERVIEW', 'EMPLOYEE', 'WORKFORCE'].includes(group.groupLabel)) {
        return {
          ...group,
          items: group.items.filter(i => !i.adminOnly)
        };
      }
      return null;
    }
    
    if (activeRole === 'Manager' || activeRole === 'HR') {
      // Manager/HR see everything except pure admin lock items unless unlocked
      return {
        ...group,
        items: group.items.filter(i => i.id !== 'settings')
      };
    }

    // Admin sees all
    return group;
  }).filter(Boolean) as NavGroup[];

  return (
    <aside
      className={`
        bg-[#06101D] border-r border-[rgba(90,150,220,0.16)] h-screen sticky top-0 z-40
        flex flex-col justify-between transition-all duration-300 shrink-0 select-none
        ${isSidebarCollapsed ? 'w-[72px]' : 'w-[260px]'}
      `}
    >
      {/* Top Header / Branding */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-[rgba(90,150,220,0.16)] bg-[#050B14]/60">
          {!isSidebarCollapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-br from-[#1677FF] to-[#22D3EE] text-white shadow-[0_0_15px_rgba(22,119,255,0.4)]">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-black tracking-wider text-[#F8FAFC] leading-none">
                  WILDTRACK
                </h1>
                <p className="text-[9px] font-bold tracking-widest text-[#22D3EE] mt-0.5 uppercase">
                  ENTERPRISE INTELLIGENCE
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto p-2 rounded-xl bg-gradient-to-br from-[#1677FF] to-[#22D3EE] text-white shadow-[0_0_15px_rgba(22,119,255,0.4)]">
              <Cpu className="w-5 h-5" />
            </div>
          )}

          {/* Toggle button */}
          {!isSidebarCollapsed && (
            <button
              onClick={() => setIsSidebarCollapsed(true)}
              className="p-1 rounded-lg text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#101F34] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Item Groups */}
        <div className="p-3 space-y-5 overflow-y-auto max-h-[calc(100vh-160px)]">
          {visibleGroups.map((group, idx) => (
            <div key={idx}>
              {!isSidebarCollapsed && (
                <h3 className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
                  {group.groupLabel}
                </h3>
              )}

              <div className="space-y-1">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentTab(item.id)}
                      title={isSidebarCollapsed ? item.label : undefined}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs transition-all relative cursor-pointer
                        ${isActive
                          ? 'bg-[#1677FF]/15 text-[#3B9CFF] border-l-4 border-[#1677FF] shadow-[0_0_20px_rgba(22,119,255,0.2)]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1677FF]/10'
                        }
                        ${isSidebarCollapsed ? 'justify-center px-0' : ''}
                      `}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#3B9CFF]' : 'text-[#64748B]'}`} />
                      {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                      {!isSidebarCollapsed && item.adminOnly && (
                        <Lock className="w-3 h-3 text-[#F5B942] ml-auto shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Area */}
      <div className="p-3 border-t border-[rgba(90,150,220,0.16)] bg-[#050B14]/60 space-y-2">
        {/* Expand button when collapsed */}
        {isSidebarCollapsed && (
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            className="w-full p-2 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)] text-[#94A3B8] hover:text-[#F8FAFC] flex justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {!isSidebarCollapsed ? (
          <>
            <div className="p-2.5 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.16)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#16C784]">
                  <span className="w-2 h-2 rounded-full bg-[#16C784] animate-pulse shadow-[0_0_8px_#16C784]" />
                  SYSTEM OPERATIONAL
                </span>
                <span className="text-[10px] font-mono text-[#64748B]">v3.4.2</span>
              </div>
              <div className="text-[10px] text-[#94A3B8] flex items-center justify-between">
                <span>Role: <strong className="text-[#3B9CFF]">{activeRole}</strong></span>
                {activeRole === 'Admin' && (
                  <button
                    onClick={() => {
                      if (isAdminUnlocked) setIsAdminUnlocked(false);
                      else setIsAdminModalOpen(true);
                    }}
                    className="text-[10px] font-bold text-[#F5B942] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    {isAdminUnlocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {isAdminUnlocked ? 'Lock Admin' : 'Unlock'}
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16C784] shadow-[0_0_8px_#16C784]" title="SYSTEM OPERATIONAL" />
          </div>
        )}
      </div>
    </aside>
  );
};
