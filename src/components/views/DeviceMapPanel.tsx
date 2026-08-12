import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Radio, RefreshCw, Layers, Shield, Battery, User, Activity, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Device } from '../../types';
import { WTPanel, WTButton, WTStatusBadge } from '../common/WTComponents';

interface DeviceMapPanelProps {
  heightClass?: string;
  showDetailsCard?: boolean;
}

export const DeviceMapPanel: React.FC<DeviceMapPanelProps> = ({ 
  heightClass = "h-[420px]", 
  showDetailsCard = true 
}) => {
  const { devices, selectedDeviceOnMap, setSelectedDeviceOnMap, pingDevice } = useApp();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});

  const [filter, setFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE' | 'ASSIGNED'>('ALL');
  const [isLive, setIsLive] = useState(true);
  const [isPinging, setIsPinging] = useState(false);

  const filteredDevices = devices.filter(d => {
    if (filter === 'ONLINE') return d.status === 'ONLINE' || d.status === 'LOW_BATTERY';
    if (filter === 'OFFLINE') return d.status === 'OFFLINE';
    if (filter === 'ASSIGNED') return !!d.assignedEmployeeId;
    return true;
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet map with dark theme
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [38.5, -96.0],
        zoom: 4,
        zoomControl: false,
        attributionControl: false,
      });

      // Add dark map tiles (CartoDB Dark Matter)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Add zoom control in top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers
    Object.values(markersRef.current).forEach((m: L.Marker) => m.remove());
    markersRef.current = {};

    // Add new device markers
    filteredDevices.forEach(device => {
      const isSelected = selectedDeviceOnMap?.id === device.id;
      const isOnline = device.status === 'ONLINE' || device.status === 'LOW_BATTERY';
      const isOffline = device.status === 'OFFLINE';

      const color = isOffline ? '#FF4D5F' : device.status === 'LOW_BATTERY' ? '#F5B942' : '#3B9CFF';

      const customHtml = `
        <div class="relative flex items-center justify-center">
          ${isSelected ? `<div class="absolute w-8 h-8 rounded-full border-2 border-[#22D3EE] animate-ping opacity-75"></div>` : ''}
          <div 
            style="background-color: ${color}; box-shadow: 0 0 12px ${color};" 
            class="w-4 h-4 rounded-full border-2 border-[#0B1728] transition-transform ${isSelected ? 'scale-125' : ''}"
          ></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-map-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([device.lat, device.lng], { icon: customIcon }).addTo(map);
      
      marker.on('click', () => {
        setSelectedDeviceOnMap(device);
        map.panTo([device.lat, device.lng], { animate: true });
      });

      markersRef.current[device.id] = marker;
    });

  }, [filteredDevices, selectedDeviceOnMap, setSelectedDeviceOnMap]);

  // Center map on selected device change
  useEffect(() => {
    if (selectedDeviceOnMap && mapInstanceRef.current) {
      mapInstanceRef.current.panTo([selectedDeviceOnMap.lat, selectedDeviceOnMap.lng], { animate: true });
    }
  }, [selectedDeviceOnMap]);

  const handlePing = async () => {
    if (!selectedDeviceOnMap) return;
    setIsPinging(true);
    await pingDevice(selectedDeviceOnMap.id);
    setIsPinging(false);
  };

  return (
    <WTPanel className="relative flex flex-col h-full overflow-hidden">
      {/* Panel Top Header Bar */}
      <div className="p-4 bg-[#071322] border-b border-[rgba(90,150,220,0.16)] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Radio className="w-5 h-5 text-[#3B9CFF] animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-[#F8FAFC] uppercase tracking-wider flex items-center gap-2">
              LIVE DEVICE TRACKING MAP
              <span className="w-2 h-2 rounded-full bg-[#16C784] shadow-[0_0_8px_#16C784]" />
            </h3>
            <p className="text-[11px] text-[#94A3B8]">Real-time GPS coordinates & telemetry feed</p>
          </div>
        </div>

        {/* Map Filter Pills */}
        <div className="flex items-center gap-1.5 bg-[#06101D] p-1 rounded-xl border border-[rgba(90,150,220,0.15)] text-xs font-semibold">
          {(['ALL', 'ONLINE', 'OFFLINE', 'ASSIGNED'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filter === f
                  ? 'bg-[#1677FF] text-white shadow-[0_0_10px_rgba(22,119,255,0.3)]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Map Container */}
      <div className="relative flex-1 min-h-[350px]">
        <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />

        {/* Selected Device Popup Overlay */}
        {showDetailsCard && selectedDeviceOnMap && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-10 bg-[#0B1728]/95 backdrop-blur-md border border-[rgba(90,150,220,0.3)] rounded-xl p-4 shadow-2xl glow-blue-sm">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[10px] font-bold text-[#3B9CFF] uppercase font-mono">{selectedDeviceOnMap.id}</span>
                <h4 className="text-sm font-bold text-[#F8FAFC]">{selectedDeviceOnMap.name}</h4>
              </div>
              <WTStatusBadge status={selectedDeviceOnMap.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 my-3 text-xs text-[#94A3B8] border-y border-[rgba(90,150,220,0.12)] py-2.5">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#3B9CFF]" />
                <span className="truncate">{selectedDeviceOnMap.assignedEmployeeName || 'Unassigned'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Battery className="w-3.5 h-3.5 text-[#16C784]" />
                <span>{selectedDeviceOnMap.battery}% Battery</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <Activity className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span>{selectedDeviceOnMap.lastPingMs ? `${selectedDeviceOnMap.lastPingMs}ms` : '18ms ping'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <Shield className="w-3.5 h-3.5 text-[#16C784]" />
                <span>{selectedDeviceOnMap.encryptionStatus}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <WTButton 
                size="sm" 
                variant="primary" 
                onClick={handlePing}
                disabled={isPinging}
                className="w-full"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
                <span>{isPinging ? 'PINGING...' : 'PING DEVICE'}</span>
              </WTButton>
            </div>
          </div>
        )}
      </div>
    </WTPanel>
  );
};
