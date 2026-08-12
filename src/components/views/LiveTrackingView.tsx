import React, { useState } from 'react';
import { 
  Radio, RefreshCw, Layers, Shield, Battery, User, Activity, 
  MapPin, Wifi, Maximize2, Minimize2, Search, Zap 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WTPanel, WTSectionHeader, WTButton, WTStatusBadge, WTSearch } from '../common/WTComponents';
import { DeviceMapPanel } from './DeviceMapPanel';

export const LiveTrackingView: React.FC = () => {
  const { devices, selectedDeviceOnMap, setSelectedDeviceOnMap, pingDevice } = useApp();
  const [search, setSearch] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPinging, setIsPinging] = useState(false);

  const filtered = devices.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.assignedEmployeeName && d.assignedEmployeeName.toLowerCase().includes(search.toLowerCase())) ||
    d.serialNumber.toLowerCase().includes(search.toLowerCase())
  );

  const selected = selectedDeviceOnMap || devices[0];

  const handlePing = async () => {
    if (!selected) return;
    setIsPinging(true);
    await pingDevice(selected.id);
    setIsPinging(false);
  };

  return (
    <div className={`space-y-6 pb-8 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#050B14] p-6 space-y-4 overflow-y-auto' : ''}`}>
      {/* Header Bar */}
      <WTSectionHeader
        title="LIVE GPS & TELEMETRY TRACKING"
        subtitle="Operations Command Center real-time position monitoring"
        badge="LIVE TELEMETRY"
      >
        <WTButton
          variant={autoRefresh ? "primary" : "secondary"}
          size="sm"
          icon={RefreshCw}
          onClick={() => setAutoRefresh(prev => !prev)}
        >
          {autoRefresh ? "AUTO REFRESH: ON" : "AUTO REFRESH: OFF"}
        </WTButton>

        <WTButton
          variant="outline"
          size="sm"
          icon={isFullscreen ? Minimize2 : Maximize2}
          onClick={() => setIsFullscreen(prev => !prev)}
        >
          {isFullscreen ? "EXIT FULLSCREEN" : "FULLSCREEN"}
        </WTButton>
      </WTSectionHeader>

      {/* Main Operations Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Devices Roster List (1 Col) */}
        <WTPanel className="p-4 flex flex-col h-[550px]">
          <div className="mb-3">
            <h3 className="text-xs font-bold text-[#F8FAFC] uppercase tracking-wider mb-2">
              MONITORED DEVICES ({filtered.length})
            </h3>
            <WTSearch
              value={search}
              onChange={setSearch}
              placeholder="Filter roster..."
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-[rgba(90,150,220,0.1)]">
            {filtered.map(dev => {
              const isSelected = selected?.id === dev.id;
              return (
                <div
                  key={dev.id}
                  onClick={() => setSelectedDeviceOnMap(dev)}
                  className={`pt-2 p-2.5 rounded-xl transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#1677FF]/20 border-[#3B9CFF] shadow-[0_0_15px_rgba(22,119,255,0.25)]'
                      : 'bg-[#071322] border-[rgba(90,150,220,0.12)] hover:border-[#3B9CFF]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#F8FAFC] truncate">{dev.name}</span>
                    <WTStatusBadge status={dev.status} />
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate">
                    {dev.assignedEmployeeName || 'Unassigned'}
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[10px] text-[#64748B] font-mono">
                    <span>BAT: {dev.battery}%</span>
                    <span>{dev.lastSeen}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </WTPanel>

        {/* Center Large Map View (2 Cols) */}
        <div className="lg:col-span-2">
          <DeviceMapPanel heightClass="h-[550px]" showDetailsCard={false} />
        </div>

        {/* Right Live Telemetry Details Drawer Panel (1 Col) */}
        <WTPanel className="p-5 flex flex-col justify-between h-[550px] overflow-y-auto">
          {selected ? (
            <div className="space-y-4">
              <div className="pb-3 border-b border-[rgba(90,150,220,0.15)] flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#3B9CFF] font-bold">{selected.id}</span>
                  <h3 className="text-base font-bold text-[#F8FAFC]">{selected.name}</h3>
                  <p className="text-xs text-[#94A3B8]">{selected.model}</p>
                </div>
                <WTStatusBadge status={selected.status} />
              </div>

              {/* Data Field Grid */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="block text-[10px] font-bold text-[#64748B] uppercase">ASSIGNED WORKFORCE EMPLOYEE</span>
                  <div className="flex items-center gap-2 text-[#F8FAFC] font-semibold mt-0.5">
                    <User className="w-4 h-4 text-[#3B9CFF]" />
                    <span>{selected.assignedEmployeeName || 'Unassigned Asset'}</span>
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] font-bold text-[#64748B] uppercase">CURRENT LOCATION</span>
                  <div className="flex items-center gap-2 text-[#F8FAFC] font-medium mt-0.5">
                    <MapPin className="w-4 h-4 text-[#22D3EE]" />
                    <span>{selected.locationName}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(90,150,220,0.1)]">
                  <div>
                    <span className="block text-[10px] font-bold text-[#64748B] uppercase">LATITUDE</span>
                    <span className="font-mono text-[#F8FAFC]">{selected.lat.toFixed(4)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-[#64748B] uppercase">LONGITUDE</span>
                    <span className="font-mono text-[#F8FAFC]">{selected.lng.toFixed(4)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(90,150,220,0.1)]">
                  <div>
                    <span className="block text-[10px] font-bold text-[#64748B] uppercase">BATTERY LEVEL</span>
                    <div className="flex items-center gap-1.5 text-[#16C784] font-mono font-bold">
                      <Battery className="w-4 h-4" /> {selected.battery}%
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-[#64748B] uppercase">LATENCY PING</span>
                    <div className="flex items-center gap-1.5 text-[#3B9CFF] font-mono font-bold">
                      <Activity className="w-4 h-4" /> {selected.lastPingMs || 18}ms
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[rgba(90,150,220,0.1)]">
                  <span className="block text-[10px] font-bold text-[#64748B] uppercase">NETWORK GATEWAY</span>
                  <div className="flex items-center gap-2 text-[#F8FAFC] font-mono text-[11px] mt-0.5">
                    <Wifi className="w-3.5 h-3.5 text-[#22D3EE]" />
                    <span>{selected.network} ({selected.ipAddress})</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[rgba(90,150,220,0.1)]">
                  <span className="block text-[10px] font-bold text-[#64748B] uppercase">SECURITY ENCRYPTION</span>
                  <div className="flex items-center gap-2 text-[#16C784] font-semibold text-[11px] mt-0.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{selected.encryptionStatus} (AES-256)</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[rgba(90,150,220,0.16)] space-y-2">
                <WTButton
                  variant="primary"
                  className="w-full"
                  onClick={handlePing}
                  disabled={isPinging}
                >
                  <RefreshCw className={`w-4 h-4 ${isPinging ? 'animate-spin' : ''}`} />
                  <span>{isPinging ? 'PINGING...' : 'TRIGGER TELEMETRY PING'}</span>
                </WTButton>
              </div>
            </div>
          ) : (
            <div className="text-center text-xs text-[#64748B] my-auto">
              Select a device from the map or list to inspect real-time telemetry.
            </div>
          )}
        </WTPanel>
      </div>
    </div>
  );
};
