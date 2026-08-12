import React from 'react';
import { 
  User, Mail, Phone, MapPin, Laptop, Calendar, ShieldCheck, 
  Clock, Edit, Link, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WTDrawer, WTButton, WTStatusBadge, WTAvatar } from '../common/WTComponents';

export const EmployeeProfileDrawer: React.FC = () => {
  const { 
    selectedEmployeeForProfile, 
    setSelectedEmployeeForProfile, 
    devices, 
    attendance, 
    leaveRequests,
    setCurrentTab 
  } = useApp();

  if (!selectedEmployeeForProfile) return null;

  const emp = selectedEmployeeForProfile;
  const assignedDevice = devices.find(d => d.id === emp.assignedDeviceId);
  const employeeAttendance = attendance.filter(a => a.employeeId === emp.id);
  const employeeLeaves = leaveRequests.filter(l => l.employeeId === emp.id);

  return (
    <WTDrawer
      isOpen={!!selectedEmployeeForProfile}
      onClose={() => setSelectedEmployeeForProfile(null)}
      title="EMPLOYEE PROFILE"
      subtitle={`Workforce ID: ${emp.id}`}
    >
      {/* Profile Header */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)]">
        <WTAvatar src={emp.avatar} name={emp.name} status={emp.status} size="lg" />
        <div>
          <h3 className="text-lg font-bold text-[#F8FAFC]">{emp.name}</h3>
          <p className="text-xs font-semibold text-[#3B9CFF]">{emp.designation}</p>
          <div className="flex items-center gap-2 mt-2">
            <WTStatusBadge status={emp.status} />
            <span className="text-[10px] text-[#64748B] font-mono">Role: {emp.role}</span>
          </div>
        </div>
      </div>

      {/* Personal & Organization Info */}
      <div className="space-y-3 p-4 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.15)]">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] pb-1 border-b border-[rgba(90,150,220,0.1)]">
          PERSONAL & ORGANIZATION DETAILS
        </h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#3B9CFF]" /> Email:
            </span>
            <span className="text-[#F8FAFC] font-medium">{emp.email}</span>
          </div>
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#3B9CFF]" /> Phone:
            </span>
            <span className="text-[#F8FAFC] font-medium">{emp.phone}</span>
          </div>
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-[#3B9CFF]" /> Department:
            </span>
            <span className="text-[#F8FAFC] font-medium">{emp.department}</span>
          </div>
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#3B9CFF]" /> Location Node:
            </span>
            <span className="text-[#F8FAFC] font-medium">{emp.location}</span>
          </div>
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#3B9CFF]" /> Joined Date:
            </span>
            <span className="text-[#F8FAFC] font-mono">{emp.joinedDate}</span>
          </div>
        </div>
      </div>

      {/* Device Assignment */}
      <div className="p-4 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.15)]">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
            ASSIGNED HARDWARE DEVICE
          </h4>
          <button
            onClick={() => {
              setSelectedEmployeeForProfile(null);
              setCurrentTab('device-assignment');
            }}
            className="text-[11px] text-[#3B9CFF] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Link className="w-3 h-3" /> Reassign
          </button>
        </div>

        {assignedDevice ? (
          <div className="p-3 rounded-lg bg-[#101F34] border border-[rgba(90,150,220,0.2)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#071322] text-[#3B9CFF]">
                <Laptop className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#F8FAFC]">{assignedDevice.name}</div>
                <div className="text-[10px] text-[#64748B] font-mono">{assignedDevice.serialNumber} • {assignedDevice.ipAddress}</div>
              </div>
            </div>
            <WTStatusBadge status={assignedDevice.status} />
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-[#101F34] border border-dashed border-[rgba(90,150,220,0.2)] text-center text-xs text-[#64748B]">
            No device currently assigned to this employee.
          </div>
        )}
      </div>

      {/* Attendance & Check-In History */}
      <div className="p-4 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.15)]">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">
          RECENT ATTENDANCE RECORD
        </h4>
        <div className="space-y-2">
          {employeeAttendance.length > 0 ? (
            employeeAttendance.map(att => (
              <div key={att.id} className="p-2.5 rounded-lg bg-[#101F34] flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#F8FAFC]">{att.date} - {att.checkIn}</div>
                  <div className="text-[10px] text-[#64748B]">{att.location}</div>
                </div>
                <WTStatusBadge status={att.status} />
              </div>
            ))
          ) : (
            <div className="text-xs text-[#64748B]">No recent attendance logs recorded.</div>
          )}
        </div>
      </div>

      {/* Quick Action Controls */}
      <div className="pt-4 border-t border-[rgba(90,150,220,0.16)] flex gap-2">
        <WTButton
          variant="primary"
          size="sm"
          className="w-full"
          onClick={() => {
            setSelectedEmployeeForProfile(null);
            setCurrentTab('attendance');
          }}
        >
          View Full Attendance
        </WTButton>
        <WTButton
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => {
            setSelectedEmployeeForProfile(null);
            setCurrentTab('leave');
          }}
        >
          View Leave History
        </WTButton>
      </div>
    </WTDrawer>
  );
};
