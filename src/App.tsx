import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/shell/Sidebar';
import { TopNav } from './components/shell/TopNav';
import { BottomMobileNav } from './components/shell/BottomMobileNav';
import { CommandPalette } from './components/shell/CommandPalette';
import { AdminPinModal } from './components/shell/AdminPinModal';
import { WTToastStack } from './components/common/WTComponents';

import { OverviewDashboard } from './components/views/OverviewDashboard';
import { EmployeeManagement } from './components/views/EmployeeManagement';
import { DeviceManagement } from './components/views/DeviceManagement';
import { LiveTrackingView } from './components/views/LiveTrackingView';
import { AttendanceCenter } from './components/views/AttendanceCenter';
import { EmployeePortalView } from './components/views/EmployeePortalView';
import { LeaveManagement } from './components/views/LeaveManagement';
import { SecurityCenter } from './components/views/SecurityCenter';
import { ReportsAnalytics } from './components/views/ReportsAnalytics';
import { SettingsView } from './components/views/SettingsView';

const MainContent: React.FC = () => {
  const { currentTab, toasts, removeToast } = useApp();

  const renderView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <OverviewDashboard />;
      case 'employees':
        return <EmployeeManagement />;
      case 'devices':
      case 'device-assignment':
        return <DeviceManagement />;
      case 'tracking':
        return <LiveTrackingView />;
      case 'attendance':
      case 'my-attendance':
        return <AttendanceCenter />;
      case 'leave':
        return <LeaveManagement />;
      case 'security':
      case 'audit-logs':
        return <SecurityCenter />;
      case 'reports':
      case 'analytics':
        return <ReportsAnalytics />;
      case 'employee-portal':
      case 'my-device':
        return <EmployeePortalView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-[#050B14] text-[#F8FAFC] overflow-hidden command-center-bg">
      {/* Sidebar Desktop */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Bar */}
        <TopNav />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 mb-16 lg:mb-0">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>

        {/* Bottom Navigation for Mobile */}
        <BottomMobileNav />
      </div>

      {/* Overlays & Modals */}
      <CommandPalette />
      <AdminPinModal />
      <WTToastStack toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
