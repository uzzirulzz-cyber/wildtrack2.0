import React, { useState } from 'react';
import { Calendar, Plus, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeaveRequest, LeaveType, LeaveStatus } from '../../types';
import { WTPanel, WTSectionHeader, WTButton, WTStatusBadge, WTModal } from '../common/WTComponents';

export const LeaveManagement: React.FC = () => {
  const { leaveRequests, employees, activeRole, approveLeave, rejectLeave } = useApp();
  const [tab, setTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  // Leave Form
  const [newLeave, setNewLeave] = useState({
    type: 'Vacation' as LeaveType,
    startDate: '2026-08-20',
    endDate: '2026-08-22',
    days: 3,
    reason: '',
  });

  const filteredLeaves = tab === 'ALL' 
    ? leaveRequests 
    : leaveRequests.filter(l => l.status === tab);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeave.reason) return;
    // Add leave request logic
    setIsApplyModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="LEAVE MANAGEMENT & APPROVALS"
        subtitle="Review workforce leave requests, time-off balances, and managerial sign-offs."
        badge={`${leaveRequests.filter(l => l.status === 'PENDING').length} PENDING`}
      >
        <WTButton
          variant="primary"
          icon={Plus}
          onClick={() => setIsApplyModalOpen(true)}
        >
          REQUEST LEAVE
        </WTButton>
      </WTSectionHeader>

      {/* Tabs */}
      <WTPanel className="p-3 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
              tab === t
                ? 'bg-[#1677FF] text-white shadow-[0_0_15px_rgba(22,119,255,0.3)] font-bold'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#101F34]'
            }`}
          >
            {t} ({t === 'ALL' ? leaveRequests.length : leaveRequests.filter(l => l.status === t).length})
          </button>
        ))}
      </WTPanel>

      {/* Leave Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLeaves.map(leave => (
          <WTPanel key={leave.id} className="p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={leave.employeeAvatar}
                  alt={leave.employeeName}
                  className="w-10 h-10 rounded-full object-cover border border-[#3B9CFF]/40"
                />
                <div>
                  <h4 className="text-sm font-bold text-[#F8FAFC]">{leave.employeeName}</h4>
                  <span className="text-[10px] font-bold text-[#3B9CFF] uppercase font-mono">{leave.type}</span>
                </div>
              </div>
              <WTStatusBadge status={leave.status} />
            </div>

            <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#94A3B8]">
                <span>DURATION ({leave.days} DAYS):</span>
                <span className="font-mono font-bold text-[#F8FAFC]">{leave.startDate} → {leave.endDate}</span>
              </div>
              <div className="text-[#94A3B8] pt-1 border-t border-[rgba(90,150,220,0.1)]">
                <span className="block text-[10px] uppercase font-bold text-[#64748B] mb-0.5">REASON:</span>
                <p className="text-[#F8FAFC] italic">"{leave.reason}"</p>
              </div>
            </div>

            {/* Actions for Admin / Manager */}
            {leave.status === 'PENDING' && (activeRole === 'Admin' || activeRole === 'Manager' || activeRole === 'HR') && (
              <div className="flex items-center gap-2 pt-2 border-t border-[rgba(90,150,220,0.12)]">
                <WTButton
                  variant="primary"
                  size="sm"
                  icon={CheckCircle2}
                  className="w-full"
                  onClick={() => approveLeave(leave.id)}
                >
                  APPROVE
                </WTButton>
                <WTButton
                  variant="danger"
                  size="sm"
                  icon={XCircle}
                  className="w-full"
                  onClick={() => rejectLeave(leave.id)}
                >
                  REJECT
                </WTButton>
              </div>
            )}
          </WTPanel>
        ))}
      </div>

      {/* Apply Leave Modal */}
      <WTModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="SUBMIT LEAVE REQUEST"
        subtitle="Submit a formal leave request for managerial approval"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">LEAVE TYPE</label>
            <select
              value={newLeave.type}
              onChange={e => setNewLeave({ ...newLeave, type: e.target.value as LeaveType })}
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            >
              <option value="Vacation">Vacation</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Personal">Personal</option>
              <option value="Remote Work">Remote Work</option>
              <option value="Parental">Parental</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">START DATE</label>
              <input
                type="date"
                value={newLeave.startDate}
                onChange={e => setNewLeave({ ...newLeave, startDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">END DATE</label>
              <input
                type="date"
                value={newLeave.endDate}
                onChange={e => setNewLeave({ ...newLeave, endDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">REASON / JUSTIFICATION *</label>
            <textarea
              required
              rows={3}
              value={newLeave.reason}
              onChange={e => setNewLeave({ ...newLeave, reason: e.target.value })}
              placeholder="State clear purpose for leave request..."
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-[rgba(90,150,220,0.16)]">
            <WTButton variant="ghost" onClick={() => setIsApplyModalOpen(false)}>
              Cancel
            </WTButton>
            <WTButton type="submit" variant="primary">
              SUBMIT LEAVE
            </WTButton>
          </div>
        </form>
      </WTModal>
    </div>
  );
};
