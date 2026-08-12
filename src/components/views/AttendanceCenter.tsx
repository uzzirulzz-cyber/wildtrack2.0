import React, { useState } from 'react';
import { Clock, CheckCircle2, AlertTriangle, XCircle, Calendar, MapPin, ShieldCheck, Filter } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTSearch, WTStatusBadge, WTMetricCard } from '../common/WTComponents';

export const AttendanceCenter: React.FC = () => {
  const { attendance, employees, checkInEmployee, checkOutEmployee } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const presentCount = attendance.filter(a => a.status === 'PRESENT').length;
  const lateCount = attendance.filter(a => a.status === 'LATE').length;
  const absentCount = employees.length - (presentCount + lateCount);
  const onLeaveCount = attendance.filter(a => a.status === 'ON_LEAVE').length;

  const hourlyAttendanceData = [
    { hour: '08:00', present: 25 },
    { hour: '08:30', present: 68 },
    { hour: '09:00', present: 112 },
    { hour: '09:30', present: 128 },
    { hour: '10:00', present: 132 },
    { hour: '11:00', present: 132 },
    { hour: '12:00', present: 130 },
  ];

  const filteredAttendance = attendance.filter(a => {
    const matchesSearch = a.employeeName.toLowerCase().includes(search.toLowerCase()) ||
                          a.department.toLowerCase().includes(search.toLowerCase()) ||
                          a.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="ATTENDANCE COMMAND CENTER"
        subtitle="Real-time workforce check-ins, geofence verifications, and shift logs."
        badge="TODAY"
      />

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <WTMetricCard
          label="PRESENT TODAY"
          value={presentCount}
          icon={CheckCircle2}
          trend={`${Math.round((presentCount/employees.length)*100)}%`}
          iconColor="text-[#16C784]"
          description="Verified check-ins"
        />
        <WTMetricCard
          label="LATE ARRIVALS"
          value={lateCount}
          icon={AlertTriangle}
          trend={lateCount > 0 ? "MONITOR" : "NONE"}
          trendPositive={lateCount === 0}
          iconColor="text-[#F5B942]"
          description="Checked in post 09:15"
        />
        <WTMetricCard
          label="ABSENT / UNACCOUNTED"
          value={Math.max(0, absentCount)}
          icon={XCircle}
          trend="UNVERIFIED"
          trendPositive={absentCount === 0}
          iconColor="text-[#FF4D5F]"
          description="No signal today"
        />
        <WTMetricCard
          label="ON LEAVE"
          value={onLeaveCount}
          icon={Calendar}
          trend="SCHEDULED"
          iconColor="text-[#3B9CFF]"
          description="Approved leave"
        />
      </div>

      {/* Hourly Timeline Chart */}
      <WTPanel className="p-5">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
          <div>
            <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#3B9CFF]" />
              TODAY'S CHECK-IN DENSITY TIMELINE
            </h3>
            <p className="text-xs text-[#94A3B8]">Hourly check-in volume distribution across corporate hubs</p>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyAttendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(90,150,220,0.1)" />
              <XAxis dataKey="hour" stroke="#64748B" fontSize={11} tickLine={false} />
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
              <Bar dataKey="present" name="Check-in Volume" fill="#1677FF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </WTPanel>

      {/* Search & Filter */}
      <WTPanel className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <WTSearch
          value={search}
          onChange={setSearch}
          placeholder="Search employee, location, or department..."
          className="w-full md:max-w-md"
        />

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-[#64748B]">STATUS:</span>
          {(['ALL', 'PRESENT', 'LATE', 'ABSENT', 'ON_LEAVE'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#1677FF] text-white font-bold'
                  : 'bg-[#071322] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </WTPanel>

      {/* Attendance Table */}
      <WTPanel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#071322] border-b border-[rgba(90,150,220,0.16)] text-[#64748B] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4 font-mono">Check In</th>
                <th className="py-3.5 px-4 font-mono">Check Out</th>
                <th className="py-3.5 px-4">Location Node</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Verification Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(90,150,220,0.12)]">
              {filteredAttendance.map(att => (
                <tr key={att.id} className="hover:bg-[#1677FF]/10 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img src={att.employeeAvatar} alt={att.employeeName} className="w-8 h-8 rounded-full object-cover border border-[#3B9CFF]/30" />
                      <div>
                        <div className="font-bold text-[#F8FAFC]">{att.employeeName}</div>
                        <div className="text-[10px] text-[#64748B]">{att.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#16C784] font-bold">{att.checkIn}</td>
                  <td className="py-3.5 px-4 font-mono text-[#94A3B8]">{att.checkOut || '--:--'}</td>
                  <td className="py-3.5 px-4 text-[#F8FAFC]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#3B9CFF]" />
                      <span>{att.location}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <WTStatusBadge status={att.status} />
                  </td>
                  <td className="py-3.5 px-4 text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#101F34] border border-[rgba(90,150,220,0.15)] text-[11px] font-mono">
                      <ShieldCheck className="w-3 h-3 text-[#22D3EE]" />
                      {att.verificationMethod}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WTPanel>
    </div>
  );
};
