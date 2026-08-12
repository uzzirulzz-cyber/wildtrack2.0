import React, { useState } from 'react';
import { 
  Users, Laptop, Clock, ShieldAlert, Activity, Radio, RefreshCw, 
  TrendingUp, Wifi, Zap, CheckCircle2, AlertTriangle, ArrowUpRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTMetricCard, WTStatusBadge, WTButton } from '../common/WTComponents';
import { DeviceMapPanel } from './DeviceMapPanel';

export const OverviewDashboard: React.FC = () => {
  const { employees, devices, attendance, auditLogs, setCurrentTab, pingDevice } = useApp();
  const [timeRange, setTimeRange] = useState<'1D' | '7D' | '30D' | '90D'>('7D');
  const [pingingId, setPingingId] = useState<string | null>(null);

  // Metrics calculations
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'ACTIVE').length;
  const totalDevices = devices.length;
  const onlineDevices = devices.filter(d => d.status === 'ONLINE' || d.status === 'LOW_BATTERY').length;
  const presentToday = attendance.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
  const attendanceRate = Math.round((presentToday / Math.max(1, totalEmployees)) * 100);
  const criticalAlerts = auditLogs.filter(l => l.status === 'CRITICAL' || l.status === 'WARNING').length;

  // Chart dataset based on selected time range
  const activityData = timeRange === '1D' ? [
    { time: '08:00', attendance: 35, activeDevices: 40, securityPulse: 98 },
    { time: '09:00', attendance: 88, activeDevices: 92, securityPulse: 99 },
    { time: '10:00', attendance: 128, activeDevices: 145, securityPulse: 100 },
    { time: '11:00', attendance: 132, activeDevices: 154, securityPulse: 98 },
    { time: '12:00', attendance: 130, activeDevices: 150, securityPulse: 99 },
    { time: '13:00', attendance: 125, activeDevices: 148, securityPulse: 99 },
    { time: '14:00', attendance: 132, activeDevices: 154, securityPulse: 100 },
  ] : [
    { time: 'Mon', attendance: 120, activeDevices: 138, securityPulse: 99 },
    { time: 'Tue', attendance: 128, activeDevices: 145, securityPulse: 98 },
    { time: 'Wed', attendance: 135, activeDevices: 150, securityPulse: 100 },
    { time: 'Thu', attendance: 130, activeDevices: 148, securityPulse: 99 },
    { time: 'Fri', attendance: 132, activeDevices: 154, securityPulse: 97 },
    { time: 'Sat', attendance: 45, activeDevices: 60, securityPulse: 100 },
    { time: 'Sun', attendance: 30, activeDevices: 42, securityPulse: 100 },
  ];

  const handlePingDevice = async (id: string) => {
    setPingingId(id);
    await pingDevice(id);
    setPingingId(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#0B1728] border border-[rgba(90,150,220,0.18)] rounded-2xl glow-blue-sm">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#22D3EE]">
            <span className="w-2 h-2 rounded-full bg-[#16C784] animate-ping" />
            ENTERPRISE COMMAND CENTER
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F8FAFC] tracking-tight uppercase mt-0.5">
            GOOD MORNING, SARAH
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            Enterprise workforce and real-time device intelligence network operational.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <span className="block text-[10px] font-mono text-[#64748B] uppercase">LAST UPDATED</span>
            <span className="text-xs font-mono font-bold text-[#3B9CFF]">09:42:21 EST</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#071322] border border-[#16C784]/30 text-[#16C784] text-xs font-bold flex items-center gap-2 shadow-[0_0_12px_rgba(22,199,132,0.2)]">
            <span className="w-2 h-2 rounded-full bg-[#16C784] shadow-[0_0_8px_#16C784]" />
            LIVE TELEMETRY
          </div>
        </div>
      </div>

      {/* KPI Cards Grid (6 Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <WTMetricCard
          label="TOTAL EMPLOYEES"
          value={totalEmployees}
          icon={Users}
          trend="+3.2%"
          description={`${activeEmployees} active workforce`}
          onClick={() => setCurrentTab('employees')}
        />
        <WTMetricCard
          label="ACTIVE WORKFORCE"
          value={activeEmployees}
          icon={CheckCircle2}
          trend="90.1%"
          iconColor="text-[#16C784]"
          description="In good standing"
          onClick={() => setCurrentTab('employees')}
        />
        <WTMetricCard
          label="HARDWARE DEVICES"
          value={totalDevices}
          icon={Laptop}
          trend="+12"
          description="Assigned & roaming"
          onClick={() => setCurrentTab('devices')}
        />
        <WTMetricCard
          label="ONLINE DEVICES"
          value={onlineDevices}
          icon={Wifi}
          trend="82.7%"
          glow={true}
          iconColor="text-[#3B9CFF]"
          description={`${devices.length - onlineDevices} offline/low battery`}
          onClick={() => setCurrentTab('tracking')}
        />
        <WTMetricCard
          label="ATTENDANCE TODAY"
          value={`${attendanceRate}%`}
          icon={Clock}
          trend="+4.1%"
          iconColor="text-[#22D3EE]"
          description={`${presentToday} checked in`}
          onClick={() => setCurrentTab('attendance')}
        />
        <WTMetricCard
          label="SECURITY ALERTS"
          value={criticalAlerts}
          icon={ShieldAlert}
          trend={criticalAlerts > 0 ? "AMBER" : "SECURE"}
          trendPositive={criticalAlerts === 0}
          iconColor={criticalAlerts > 0 ? "text-[#F5B942]" : "text-[#16C784]"}
          description={criticalAlerts > 0 ? "2 warnings require review" : "System secure"}
          onClick={() => setCurrentTab('security')}
        />
      </div>

      {/* Main Command Center: Workforce Activity Chart & Device Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workforce Activity Chart Panel (2 Cols) */}
        <WTPanel className="lg:col-span-2 p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
            <div>
              <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#3B9CFF]" />
                WORKFORCE & DEVICE ACTIVITY TELEMETRY
              </h3>
              <p className="text-xs text-[#94A3B8]">Real-time attendance density vs active device connections</p>
            </div>

            {/* Time Filter Buttons */}
            <div className="flex items-center gap-1 bg-[#071322] p-1 rounded-xl border border-[rgba(90,150,220,0.15)] text-xs font-semibold">
              {(['1D', '7D', '30D', '90D'] as const).map(tr => (
                <button
                  key={tr}
                  onClick={() => setTimeRange(tr)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    timeRange === tr 
                      ? 'bg-[#1677FF] text-white shadow-[0_0_10px_rgba(22,119,255,0.3)]' 
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts Area Chart */}
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1677FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#1677FF" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorDevices" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(90,150,220,0.1)" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#071322', 
                    borderColor: 'rgba(90,150,220,0.3)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px'
                  }} 
                />
                <Area type="monotone" dataKey="attendance" name="Attendance Count" stroke="#1677FF" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAttendance)" />
                <Area type="monotone" dataKey="activeDevices" name="Active Devices" stroke="#22D3EE" strokeWidth={2} fillOpacity={1} fill="url(#colorDevices)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[rgba(90,150,220,0.12)] mt-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#1677FF] shrink-0" />
              <div>
                <div className="text-[10px] text-[#64748B] uppercase font-bold">ATTENDANCE LOGS</div>
                <div className="text-sm font-bold text-[#F8FAFC]">132 Checked In</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#22D3EE] shrink-0" />
              <div>
                <div className="text-[10px] text-[#64748B] uppercase font-bold">CONNECTED DEVICES</div>
                <div className="text-sm font-bold text-[#F8FAFC]">154 Active Nodes</div>
              </div>
            </div>
            <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
              <span className="w-3 h-3 rounded-full bg-[#16C784] shrink-0" />
              <div>
                <div className="text-[10px] text-[#64748B] uppercase font-bold">NETWORK HEALTH</div>
                <div className="text-sm font-bold text-[#16C784]">99.8% Operational</div>
              </div>
            </div>
          </div>
        </WTPanel>

        {/* Device Status Side Panel (1 Col) */}
        <WTPanel className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide">
                  DEVICE STATUS
                </h3>
                <p className="text-xs text-[#94A3B8]">Hardware roster status telemetry</p>
              </div>
              <WTButton size="sm" variant="ghost" onClick={() => setCurrentTab('devices')}>
                View All
              </WTButton>
            </div>

            {/* Quick Status Stats */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)]">
                <span className="text-[10px] font-bold text-[#64748B] uppercase">ONLINE</span>
                <div className="text-lg font-bold text-[#16C784] mt-0.5 tabular-nums">{onlineDevices}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)]">
                <span className="text-[10px] font-bold text-[#64748B] uppercase">OFFLINE</span>
                <div className="text-lg font-bold text-[#FF4D5F] mt-0.5 tabular-nums">{totalDevices - onlineDevices}</div>
              </div>
            </div>

            {/* Device List Rows */}
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {devices.slice(0, 5).map(dev => (
                <div
                  key={dev.id}
                  className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)] hover:border-[#3B9CFF]/40 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F8FAFC] truncate">{dev.name}</div>
                    <div className="text-[10px] text-[#94A3B8] truncate">{dev.assignedEmployeeName || 'Unassigned'}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <WTStatusBadge status={dev.status} />
                    <button
                      onClick={() => handlePingDevice(dev.id)}
                      disabled={pingingId === dev.id}
                      className="p-1 rounded bg-[#101F34] hover:bg-[#1677FF]/30 text-[#3B9CFF] cursor-pointer"
                      title="Ping device"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${pingingId === dev.id ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[rgba(90,150,220,0.12)] flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Active Heartbeat: <strong className="text-[#3B9CFF]">15s cycle</strong></span>
            <span className="text-[#16C784] font-semibold">100% Encrypted</span>
          </div>
        </WTPanel>
      </div>

      {/* Live Device Map Panel */}
      <div className="grid grid-cols-1 gap-6">
        <DeviceMapPanel heightClass="h-[400px]" />
      </div>

      {/* Recent Security & Audit Logs Section */}
      <WTPanel className="p-5">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
          <div>
            <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#F5B942]" />
              RECENT AUDIT & SECURITY TELEMETRY
            </h3>
            <p className="text-xs text-[#94A3B8]">Real-time system actions and policy enforcement events</p>
          </div>
          <WTButton size="sm" variant="outline" onClick={() => setCurrentTab('audit-logs')}>
            View Full Audit Log <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
          </WTButton>
        </div>

        <div className="divide-y divide-[rgba(90,150,220,0.12)]">
          {auditLogs.slice(0, 4).map(log => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[#64748B] text-[11px] shrink-0">{log.timestamp}</span>
                <WTStatusBadge status={log.status} />
                <div>
                  <span className="font-bold text-[#F8FAFC]">{log.user}</span>
                  <span className="text-[#94A3B8] ml-2">[{log.action}]</span>
                  <p className="text-[#64748B] text-[11px] mt-0.5">{log.details}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#94A3B8] shrink-0 bg-[#071322] px-2 py-1 rounded border border-[rgba(90,150,220,0.1)]">
                IP: {log.ip}
              </span>
            </div>
          ))}
        </div>
      </WTPanel>
    </div>
  );
};
