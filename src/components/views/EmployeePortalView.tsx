import React, { useState } from 'react';
import { 
  User, CheckCircle2, LogOut, LogIn, Laptop, MapPin, 
  Clock, Shield, Battery, Calendar, AlertCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTStatusBadge } from '../common/WTComponents';

export const EmployeePortalView: React.FC = () => {
  const { employees, devices, attendance, leaveRequests, checkInEmployee, checkOutEmployee } = useApp();
  
  // Current user (Sarah Jenkins as default employee portal viewer)
  const user = employees[0];
  const assignedDevice = devices.find(d => d.id === user.assignedDeviceId);
  const userAttendance = attendance.filter(a => a.employeeId === user.id);
  const userLeaves = leaveRequests.filter(l => l.employeeId === user.id);

  const [locationInput, setLocationInput] = useState('San Francisco HQ - Gate 1');
  const isCheckedIn = user.checkInStatus === 'CHECKED_IN';

  const handleToggleCheckIn = () => {
    if (isCheckedIn) {
      checkOutEmployee(user.id);
    } else {
      checkInEmployee(user.id, locationInput);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="MY WORKSPACE PORTAL"
        subtitle="Employee self-service dashboard for attendance, hardware, and leave management."
      />

      {/* Hero Workspace Card */}
      <WTPanel elevated className="p-6 sm:p-8 bg-gradient-to-r from-[#0B1728] via-[#101F34] to-[#071322] border-[rgba(90,150,220,0.25)] glow-blue-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#3B9CFF] shadow-[0_0_20px_rgba(59,156,255,0.3)]"
            />
            <div>
              <span className="text-xs font-bold text-[#3B9CFF] uppercase tracking-widest font-mono">
                WORKFORCE MEMBER • {user.id}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#F8FAFC] tracking-tight">
                WELCOME BACK, {user.name.toUpperCase()}
              </h1>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                {user.designation} • {user.department}
              </p>
              <div className="flex items-center gap-3 mt-3">
                <WTStatusBadge status={user.checkInStatus} />
                {user.lastCheckInTime && (
                  <span className="text-xs text-[#64748B] font-mono">
                    Check-in: <strong className="text-[#16C784]">{user.lastCheckInTime}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Large Action Check-In/Check-Out Button */}
          <div className="bg-[#071322] p-4 rounded-2xl border border-[rgba(90,150,220,0.2)] flex flex-col items-center justify-center min-w-[220px]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
              SHIFT VERIFICATION
            </span>
            <button
              onClick={handleToggleCheckIn}
              className={`w-full py-3.5 px-6 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 ${
                isCheckedIn
                  ? 'bg-[#FF4D5F] hover:bg-[#ff6b7a] text-white shadow-[0_0_20px_rgba(255,77,95,0.4)] border border-[#FF4D5F]/30'
                  : 'bg-[#16C784] hover:bg-[#20e097] text-white shadow-[0_0_20px_rgba(22,199,132,0.4)] border border-[#16C784]/30'
              }`}
            >
              {isCheckedIn ? (
                <>
                  <LogOut className="w-5 h-5" />
                  <span>CHECK OUT NOW</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>CHECK IN NOW</span>
                </>
              )}
            </button>
            <p className="text-[10px] text-[#94A3B8] mt-2 font-mono flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#22D3EE]" /> GPS Geofence verified
            </p>
          </div>
        </div>
      </WTPanel>

      {/* Grid: Assigned Device & Shift Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* My Assigned Hardware Card */}
        <WTPanel className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-[#3B9CFF]" />
                  MY ASSIGNED HARDWARE
                </h3>
                <p className="text-xs text-[#94A3B8]">Telemetry & encryption health status</p>
              </div>
              {assignedDevice && <WTStatusBadge status={assignedDevice.status} />}
            </div>

            {assignedDevice ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.15)] flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#F8FAFC]">{assignedDevice.name}</div>
                    <div className="text-xs text-[#94A3B8] font-mono">{assignedDevice.serialNumber} • {assignedDevice.model}</div>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-xs text-[#64748B] block uppercase">BATTERY</span>
                    <span className="text-sm font-bold text-[#16C784] flex items-center gap-1">
                      <Battery className="w-4 h-4" /> {assignedDevice.battery}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)]">
                    <span className="text-[10px] text-[#64748B] uppercase font-bold">IP ADDRESS</span>
                    <div className="font-mono font-bold text-[#F8FAFC] mt-0.5">{assignedDevice.ipAddress}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)]">
                    <span className="text-[10px] text-[#64748B] uppercase font-bold">ENCRYPTION</span>
                    <div className="font-bold text-[#16C784] mt-0.5 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5" /> AES-256
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-[#64748B]">
                No active device registered under your profile.
              </div>
            )}
          </div>
        </WTPanel>

        {/* My Shift & Attendance Log */}
        <WTPanel className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[rgba(90,150,220,0.12)]">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC] uppercase tracking-wide flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#22D3EE]" />
                  MY SHIFT HISTORY
                </h3>
                <p className="text-xs text-[#94A3B8]">Recent attendance timestamps</p>
              </div>
            </div>

            <div className="space-y-2 max-h-[180px] overflow-y-auto">
              {userAttendance.map(a => (
                <div key={a.id} className="p-3 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#F8FAFC]">{a.date}</div>
                    <div className="text-[11px] text-[#64748B]">{a.location}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[#16C784] font-bold block">{a.checkIn}</span>
                    <WTStatusBadge status={a.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </WTPanel>
      </div>
    </div>
  );
};
