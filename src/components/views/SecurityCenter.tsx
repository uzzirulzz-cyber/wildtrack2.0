import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Lock, Terminal, FileText, Filter, AlertTriangle, Key } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTSearch, WTStatusBadge, WTMetricCard } from '../common/WTComponents';

export const SecurityCenter: React.FC = () => {
  const { auditLogs, isAdminUnlocked, setIsAdminModalOpen } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const totalLogs = auditLogs.length;
  const criticalLogs = auditLogs.filter(l => l.status === 'CRITICAL' || l.status === 'WARNING').length;

  const filteredLogs = auditLogs.filter(l => {
    const matchesSearch = l.user.toLowerCase().includes(search.toLowerCase()) ||
                          l.action.toLowerCase().includes(search.toLowerCase()) ||
                          l.details.toLowerCase().includes(search.toLowerCase()) ||
                          l.ip.includes(search);
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="SECURITY & OPERATIONS CENTER"
        subtitle="High-security access governance, audit logs, and security policy enforcement."
        badge="ADMIN SECURE"
      />

      {/* Top Security Status KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <WTMetricCard
          label="SECURITY STATUS"
          value={isAdminUnlocked ? "SYSTEM SECURE" : "ADMIN LOCKED"}
          icon={ShieldCheck}
          trend={isAdminUnlocked ? "OPTIMAL" : "LOCKED"}
          iconColor={isAdminUnlocked ? "text-[#16C784]" : "text-[#FF4D5F]"}
          glow={isAdminUnlocked}
          description="Encryption & access control active"
        />
        <WTMetricCard
          label="ACTIVE SECURE SESSIONS"
          value={42}
          icon={Lock}
          trend="+4"
          iconColor="text-[#3B9CFF]"
          description="Verified workforce connections"
        />
        <WTMetricCard
          label="CRITICAL ALERTS"
          value={criticalLogs}
          icon={ShieldAlert}
          trend={criticalLogs > 0 ? "AMBER" : "CLEAN"}
          trendPositive={criticalLogs === 0}
          iconColor={criticalLogs > 0 ? "text-[#F5B942]" : "text-[#16C784]"}
          description="Policy enforcement logs"
        />
        <WTMetricCard
          label="AUDIT EVENTS TODAY"
          value={1284}
          icon={Terminal}
          trend="+18%"
          iconColor="text-[#22D3EE]"
          description="Immutable audit trail"
        />
      </div>

      {/* Search & Filter */}
      <WTPanel className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <WTSearch
          value={search}
          onChange={setSearch}
          placeholder="Filter by user, action, IP address, or details..."
          className="w-full md:max-w-md"
        />

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-[#64748B]">LEVEL:</span>
          {(['ALL', 'SUCCESS', 'WARNING', 'CRITICAL', 'INFO'] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setStatusFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === lvl
                  ? 'bg-[#1677FF] text-white font-bold'
                  : 'bg-[#071322] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </WTPanel>

      {/* Audit Timeline Table */}
      <WTPanel className="overflow-hidden">
        <div className="p-4 bg-[#071322] border-b border-[rgba(90,150,220,0.16)] flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#F8FAFC] uppercase tracking-wider flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#3B9CFF]" />
            IMMUTABLE SECURITY AUDIT LOG TRAIL
          </h3>
          <span className="text-[11px] text-[#64748B] font-mono">{filteredLogs.length} EVENTS</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-mono">
            <thead>
              <tr className="bg-[#0B1728] border-b border-[rgba(90,150,220,0.16)] text-[#64748B] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">User & Role</th>
                <th className="py-3.5 px-4">Action Event</th>
                <th className="py-3.5 px-4">Resource Node</th>
                <th className="py-3.5 px-4">IP Address</th>
                <th className="py-3.5 px-4">Level</th>
                <th className="py-3.5 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(90,150,220,0.12)]">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#1677FF]/10 transition-colors">
                  <td className="py-3.5 px-4 text-[#3B9CFF] font-bold whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-3.5 px-4 font-sans">
                    <div className="font-bold text-[#F8FAFC]">{log.user}</div>
                    <div className="text-[10px] text-[#64748B] font-mono">{log.role}</div>
                  </td>
                  <td className="py-3.5 px-4 text-[#22D3EE] font-bold">{log.action}</td>
                  <td className="py-3.5 px-4 text-[#94A3B8]">{log.resource}</td>
                  <td className="py-3.5 px-4 text-[#64748B]">{log.ip}</td>
                  <td className="py-3.5 px-4">
                    <WTStatusBadge status={log.status} />
                  </td>
                  <td className="py-3.5 px-4 font-sans text-[#94A3B8] max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WTPanel>
    </div>
  );
};
