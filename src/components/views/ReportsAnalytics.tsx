import React from 'react';
import { BarChart3, TrendingUp, Users, Laptop, Clock, ShieldCheck, Download } from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTMetricCard } from '../common/WTComponents';

export const ReportsAnalytics: React.FC = () => {
  const { addToast } = useApp();

  const growthData = [
    { month: 'Jan', employees: 110, devices: 130 },
    { month: 'Feb', employees: 118, devices: 142 },
    { month: 'Mar', employees: 125, devices: 155 },
    { month: 'Apr', employees: 132, devices: 168 },
    { month: 'May', employees: 138, devices: 176 },
    { month: 'Jun', employees: 142, devices: 186 },
  ];

  const departmentData = [
    { name: 'Operations', count: 42, color: '#1677FF' },
    { name: 'Cybersecurity', count: 28, color: '#22D3EE' },
    { name: 'HR', count: 18, color: '#16C784' },
    { name: 'Field Logistics', count: 34, color: '#F5B942' },
    { name: 'DevOps', count: 20, color: '#FF4D5F' },
  ];

  const handleExport = () => {
    addToast('Report Export Triggered', 'Generated WildTrack Intelligence PDF/CSV summary.', 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="REPORTS & INTELLIGENCE ANALYTICS"
        subtitle="Workforce metrics, device utilization, and operational efficiency analytics."
      >
        <WTButton variant="primary" icon={Download} onClick={handleExport}>
          EXPORT REPORT SUMMARY
        </WTButton>
      </WTSectionHeader>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <WTMetricCard
          label="EMPLOYEE GROWTH"
          value="142"
          icon={Users}
          trend="+18.4%"
          description="Year to date expansion"
        />
        <WTMetricCard
          label="AVG ATTENDANCE RATE"
          value="94.2%"
          icon={Clock}
          trend="+2.1%"
          iconColor="text-[#16C784]"
          description="Consistent workforce presence"
        />
        <WTMetricCard
          label="DEVICE UTILIZATION"
          value="88.6%"
          icon={Laptop}
          trend="+5.3%"
          iconColor="text-[#3B9CFF]"
          description="Optimal hardware usage"
        />
        <WTMetricCard
          label="SECURITY UPTIME"
          value="99.99%"
          icon={ShieldCheck}
          trend="OPTIMAL"
          iconColor="text-[#22D3EE]"
          description="Zero security breaches"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Area Chart */}
        <WTPanel className="p-5">
          <h3 className="text-sm font-bold text-[#F8FAFC] uppercase tracking-wide mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#3B9CFF]" />
            WORKFORCE & HARDWARE ROSTER EXPANSION
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEmp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1677FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#1677FF" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(90,150,220,0.1)" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071322',
                    borderColor: 'rgba(90,150,220,0.3)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px'
                  }}
                />
                <Area type="monotone" dataKey="employees" name="Employees" stroke="#1677FF" fill="url(#colorEmp)" strokeWidth={2} />
                <Area type="monotone" dataKey="devices" name="Devices" stroke="#22D3EE" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </WTPanel>

        {/* Department Distribution Pie Chart */}
        <WTPanel className="p-5 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-[#F8FAFC] uppercase tracking-wide mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#22D3EE]" />
            DEPARTMENTAL DISTRIBUTION
          </h3>
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071322',
                    borderColor: 'rgba(90,150,220,0.3)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-[rgba(90,150,220,0.12)] text-xs">
            {departmentData.map(d => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-[#94A3B8] truncate">{d.name}: <strong className="text-[#F8FAFC]">{d.count}</strong></span>
              </div>
            ))}
          </div>
        </WTPanel>
      </div>
    </div>
  );
};
