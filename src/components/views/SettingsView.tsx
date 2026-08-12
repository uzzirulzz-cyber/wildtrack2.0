import React, { useState, useEffect } from 'react';
import { Settings, Shield, Lock, Radio, Bell, Save, Key, RefreshCw, Database, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTStatusBadge } from '../common/WTComponents';

export const SettingsView: React.FC = () => {
  const { isAdminUnlocked, setIsAdminUnlocked, setIsAdminModalOpen, addToast, addAuditLog } = useApp();

  const [geofenceRadius, setGeofenceRadius] = useState(250);
  const [heartbeatInterval, setHeartbeatInterval] = useState(15);
  const [allowRemoteCheckIn, setAllowRemoteCheckIn] = useState(true);
  const [requireBiometric, setRequireBiometric] = useState(false);

  const [dbStatus, setDbStatus] = useState<{
    loading: boolean;
    connected?: boolean;
    configured?: boolean;
    database?: string;
    user?: string;
    time?: string;
    error?: string;
    message?: string;
  }>({ loading: true });

  const checkDbStatus = async () => {
    setDbStatus(prev => ({ ...prev, loading: true }));
    try {
      const res = await fetch('/api/db/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus({ loading: false, ...data });
      } else {
        const errData = await res.json().catch(() => ({}));
        setDbStatus({ loading: false, connected: false, configured: true, error: errData.error || 'Server error' });
      }
    } catch (err: any) {
      setDbStatus({ loading: false, connected: false, configured: false, error: err.message });
    }
  };

  useEffect(() => {
    checkDbStatus();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addAuditLog('SETTINGS_UPDATE', 'System Configuration', `Updated geofence radius to ${geofenceRadius}m, heartbeat ${heartbeatInterval}s`);
    addToast('Configuration Saved', 'System settings updated successfully', 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      <WTSectionHeader
        title="SYSTEM CONFIGURATION & SETTINGS"
        subtitle="Configure enterprise security parameters, geofence radius, and telemetry intervals."
        badge="ADMIN"
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Security Lock Control Card */}
        <WTPanel className="p-5">
          <div className="flex items-center justify-between pb-4 border-b border-[rgba(90,150,220,0.12)]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#071322] text-[#F5B942] border border-[#F5B942]/30">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F8FAFC] uppercase">ADMINISTRATIVE PIN AUTHORIZATION LOCK</h3>
                <p className="text-xs text-[#94A3B8]">Toggle session lock requirement for sensitive operations</p>
              </div>
            </div>

            <WTButton
              type="button"
              variant={isAdminUnlocked ? "danger" : "primary"}
              onClick={() => {
                if (isAdminUnlocked) setIsAdminUnlocked(false);
                else setIsAdminModalOpen(true);
              }}
            >
              {isAdminUnlocked ? "LOCK ADMIN CONSOLE" : "UNLOCK ADMIN CONSOLE"}
            </WTButton>
          </div>
        </WTPanel>

        {/* Geofence & Location Parameters */}
        <WTPanel className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F8FAFC] uppercase flex items-center gap-2 pb-3 border-b border-[rgba(90,150,220,0.12)]">
            <Radio className="w-4 h-4 text-[#3B9CFF]" />
            GEOFENCE & TELEMETRY PARAMETERS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">
                GEOFENCE BOUNDARY RADIUS ({geofenceRadius} METERS)
              </label>
              <input
                type="range"
                min={50}
                max={1000}
                step={25}
                value={geofenceRadius}
                onChange={e => setGeofenceRadius(Number(e.target.value))}
                className="w-full accent-[#1677FF] cursor-pointer"
              />
              <p className="text-[10px] text-[#64748B] mt-1">Authorized check-in boundary around enterprise facility coordinates.</p>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">
                DEVICE TELEMETRY HEARTBEAT INTERVAL ({heartbeatInterval} SECONDS)
              </label>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={heartbeatInterval}
                onChange={e => setHeartbeatInterval(Number(e.target.value))}
                className="w-full accent-[#22D3EE] cursor-pointer"
              />
              <p className="text-[10px] text-[#64748B] mt-1">Frequency of GPS, battery, and network ping updates.</p>
            </div>
          </div>

          <div className="pt-3 border-t border-[rgba(90,150,220,0.12)] space-y-3 text-xs">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowRemoteCheckIn}
                onChange={e => setAllowRemoteCheckIn(e.target.checked)}
                className="w-4 h-4 rounded accent-[#1677FF]"
              />
              <span className="text-[#F8FAFC] font-semibold">Allow Remote Employee Check-in Override</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={requireBiometric}
                onChange={e => setRequireBiometric(e.target.checked)}
                className="w-4 h-4 rounded accent-[#1677FF]"
              />
              <span className="text-[#F8FAFC] font-semibold">Mandate Biometric Verification for High-Security Facilities</span>
            </label>
          </div>
        </WTPanel>

        {/* PostgreSQL Database Status Panel */}
        <WTPanel className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(90,150,220,0.12)]">
            <h3 className="text-sm font-bold text-[#F8FAFC] uppercase flex items-center gap-2">
              <Database className="w-4 h-4 text-[#22D3EE]" />
              POSTGRESQL DATABASE CONNECTOR STATUS
            </h3>
            <WTButton
              type="button"
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={checkDbStatus}
            >
              REFRESH STATUS
            </WTButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#071322] border border-[#1E293B]">
              <span className="text-[10px] uppercase font-semibold text-[#64748B] block mb-1">CONNECTION STATE</span>
              <div className="flex items-center gap-2">
                {dbStatus.loading ? (
                  <RefreshCw className="w-4 h-4 text-[#3B9CFF] animate-spin" />
                ) : dbStatus.connected ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    <span className="font-bold text-[#10B981] uppercase">ONLINE & CONNECTED</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#F5B942]" />
                    <span className="font-bold text-[#F5B942] uppercase">MEMORY FALLBACK</span>
                  </>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#071322] border border-[#1E293B]">
              <span className="text-[10px] uppercase font-semibold text-[#64748B] block mb-1">HOST / ENGINE</span>
              <span className="font-mono text-[#F8FAFC]">
                {dbStatus.connected ? 'Neon PostgreSQL (Cloud Pooler)' : 'Local In-Memory Engine'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#071322] border border-[#1E293B]">
              <span className="text-[10px] uppercase font-semibold text-[#64748B] block mb-1">DATABASE NAME</span>
              <span className="font-mono text-[#3B9CFF]">
                {dbStatus.database || 'neondb'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#071322] border border-[#1E293B]">
              <span className="text-[10px] uppercase font-semibold text-[#64748B] block mb-1">ACTIVE DB USER</span>
              <span className="font-mono text-[#E2E8F0]">
                {dbStatus.user || 'neondb_owner'}
              </span>
            </div>
          </div>

          {dbStatus.connected && (
            <div className="p-3 rounded-lg bg-[#10B981]/10 border border-[#10B981]/30 text-xs text-[#10B981] flex items-center justify-between">
              <span>Database handshake verified at {dbStatus.time ? new Date(dbStatus.time).toLocaleTimeString() : 'now'}. Auto-schema migrations active for employees, devices, attendance, and audit logs.</span>
              <WTStatusBadge status="SUCCESS" />
            </div>
          )}

          {!dbStatus.connected && dbStatus.configured && dbStatus.error && (
            <div className="p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-xs text-[#EF4444]">
              <strong>Connection Error:</strong> {dbStatus.error}
            </div>
          )}
        </WTPanel>

        {/* Submit */}
        <div className="flex justify-end">
          <WTButton type="submit" variant="primary" icon={Save} size="lg">
            SAVE SYSTEM CONFIGURATION
          </WTButton>
        </div>
      </form>
    </div>
  );
};
