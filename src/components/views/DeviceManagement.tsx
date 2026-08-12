import React, { useState } from 'react';
import { 
  Laptop, Smartphone, Tablet, Radio, Plus, RefreshCw, Link, 
  MapPin, Shield, Battery, Search, Filter, Eye 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Device, DeviceStatus, DeviceType } from '../../types';
import { 
  WTPanel, WTSectionHeader, WTButton, WTSearch, WTStatusBadge, 
  WTModal, WTMetricCard 
} from '../common/WTComponents';

export const DeviceManagement: React.FC = () => {
  const { devices, employees, assignDevice, addDevice, pingDevice, setSelectedDeviceOnMap, setCurrentTab } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [pingingId, setPingingId] = useState<string | null>(null);

  // Modals state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDeviceToAssign, setSelectedDeviceToAssign] = useState<Device | null>(null);
  const [assignEmployeeId, setAssignEmployeeId] = useState<string>('');

  // New Device Form State
  const [newDev, setNewDev] = useState({
    name: '',
    type: 'Laptop' as DeviceType,
    serialNumber: '',
    model: 'Enterprise Edition',
    status: 'UNASSIGNED' as DeviceStatus,
    battery: 100,
    lastSeen: 'Just now',
    locationName: 'San Francisco HQ Depot',
    lat: 37.7749,
    lng: -122.4194,
    ipAddress: '192.168.1.200',
    network: 'WT-SECURE-HQ-5G',
    osVersion: 'Enterprise Security OS',
    encryptionStatus: 'ENCRYPTED' as const,
  });

  const totalDevices = devices.length;
  const onlineDevices = devices.filter(d => d.status === 'ONLINE' || d.status === 'LOW_BATTERY').length;
  const offlineDevices = devices.filter(d => d.status === 'OFFLINE').length;
  const unassignedDevices = devices.filter(d => d.status === 'UNASSIGNED').length;

  const filteredDevices = devices.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
                          d.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
                          (d.assignedEmployeeName && d.assignedEmployeeName.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || d.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handlePing = async (id: string) => {
    setPingingId(id);
    await pingDevice(id);
    setPingingId(null);
  };

  const handleOpenAssign = (dev: Device) => {
    setSelectedDeviceToAssign(dev);
    setAssignEmployeeId(dev.assignedEmployeeId || '');
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDeviceToAssign) {
      assignDevice(selectedDeviceToAssign.id, assignEmployeeId || undefined);
      setIsAssignModalOpen(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDev.name || !newDev.serialNumber) return;
    addDevice(newDev);
    setIsAddModalOpen(false);
  };

  const deviceIcons = {
    Laptop: <Laptop className="w-4 h-4 text-[#3B9CFF]" />,
    Mobile: <Smartphone className="w-4 h-4 text-[#22D3EE]" />,
    Tablet: <Tablet className="w-4 h-4 text-[#16C784]" />,
    Scanner: <Radio className="w-4 h-4 text-[#F5B942]" />,
    'IoT Tracker': <Radio className="w-4 h-4 text-[#FF4D5F]" />,
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <WTSectionHeader
        title="DEVICE MANAGEMENT & ROSTER"
        subtitle="Manage corporate hardware inventory, encryption statuses, and employee assignments."
        badge={`${devices.length} ASSETS`}
      >
        <WTButton
          variant="primary"
          icon={Plus}
          onClick={() => setIsAddModalOpen(true)}
        >
          REGISTER DEVICE
        </WTButton>
      </WTSectionHeader>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <WTMetricCard
          label="TOTAL HARDWARE"
          value={totalDevices}
          icon={Laptop}
          trend="+12%"
          description="Monitored in system"
        />
        <WTMetricCard
          label="ONLINE"
          value={onlineDevices}
          icon={Radio}
          trend={`${Math.round((onlineDevices/totalDevices)*100)}%`}
          iconColor="text-[#16C784]"
          description="Active heartbeat"
        />
        <WTMetricCard
          label="OFFLINE"
          value={offlineDevices}
          icon={Radio}
          trend={offlineDevices > 0 ? "ATTN" : "CLEAN"}
          trendPositive={offlineDevices === 0}
          iconColor="text-[#FF4D5F]"
          description="No recent heartbeat"
        />
        <WTMetricCard
          label="UNASSIGNED DEPOT"
          value={unassignedDevices}
          icon={Link}
          trend="AVAILABLE"
          iconColor="text-[#F5B942]"
          description="Ready for deployment"
        />
      </div>

      {/* Search & Filters */}
      <WTPanel className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <WTSearch
          value={search}
          onChange={setSearch}
          placeholder="Search by device name, serial number, or employee..."
          className="w-full md:max-w-md"
        />

        <div className="flex items-center gap-3 overflow-x-auto text-xs font-semibold">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#071322] p-1.5 rounded-xl border border-[rgba(90,150,220,0.18)]">
            <Filter className="w-3.5 h-3.5 text-[#3B9CFF] ml-1" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-transparent text-[#F8FAFC] outline-none text-xs cursor-pointer font-medium"
            >
              <option value="ALL" className="bg-[#0B1728]">All Statuses</option>
              <option value="ONLINE" className="bg-[#0B1728]">ONLINE</option>
              <option value="OFFLINE" className="bg-[#0B1728]">OFFLINE</option>
              <option value="LOW_BATTERY" className="bg-[#0B1728]">LOW BATTERY</option>
              <option value="UNASSIGNED" className="bg-[#0B1728]">UNASSIGNED</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1 bg-[#071322] p-1.5 rounded-xl border border-[rgba(90,150,220,0.18)]">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-transparent text-[#F8FAFC] outline-none text-xs cursor-pointer font-medium"
            >
              <option value="ALL" className="bg-[#0B1728]">All Types</option>
              <option value="Laptop" className="bg-[#0B1728]">Laptop</option>
              <option value="Mobile" className="bg-[#0B1728]">Mobile</option>
              <option value="Tablet" className="bg-[#0B1728]">Tablet</option>
              <option value="Scanner" className="bg-[#0B1728]">Scanner</option>
              <option value="IoT Tracker" className="bg-[#0B1728]">IoT Tracker</option>
            </select>
          </div>
        </div>
      </WTPanel>

      {/* Device Table */}
      <WTPanel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#071322] border-b border-[rgba(90,150,220,0.16)] text-[#64748B] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Device & Model</th>
                <th className="py-3.5 px-4 font-mono">Serial No.</th>
                <th className="py-3.5 px-4">Assigned Employee</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Battery</th>
                <th className="py-3.5 px-4">Last Telemetry</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(90,150,220,0.12)]">
              {filteredDevices.map(dev => (
                <tr key={dev.id} className="hover:bg-[#1677FF]/10 transition-colors group">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.18)]">
                        {deviceIcons[dev.type]}
                      </div>
                      <div>
                        <div className="font-bold text-[#F8FAFC] group-hover:text-[#3B9CFF] transition-colors">{dev.name}</div>
                        <div className="text-[10px] text-[#64748B]">{dev.model} • {dev.osVersion}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#3B9CFF] font-bold">{dev.serialNumber}</td>
                  <td className="py-3.5 px-4">
                    {dev.assignedEmployeeName ? (
                      <span className="font-bold text-[#F8FAFC]">{dev.assignedEmployeeName}</span>
                    ) : (
                      <span className="text-[#64748B] italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <WTStatusBadge status={dev.status} />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-[#101F34] overflow-hidden border border-[rgba(90,150,220,0.15)]">
                        <div
                          style={{ width: `${dev.battery}%` }}
                          className={`h-full ${
                            dev.battery > 50 ? 'bg-[#16C784]' : dev.battery > 20 ? 'bg-[#F5B942]' : 'bg-[#FF4D5F]'
                          }`}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#94A3B8]">{dev.battery}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[11px] text-[#94A3B8]">
                    <div>{dev.lastSeen}</div>
                    <div className="text-[10px] text-[#64748B] font-mono">{dev.ipAddress}</div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <WTButton
                        size="sm"
                        variant="ghost"
                        onClick={() => handlePing(dev.id)}
                        disabled={pingingId === dev.id}
                        title="Ping Device"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${pingingId === dev.id ? 'animate-spin' : ''}`} />
                      </WTButton>

                      <WTButton
                        size="sm"
                        variant="secondary"
                        onClick={() => handleOpenAssign(dev)}
                      >
                        Assign
                      </WTButton>

                      <WTButton
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedDeviceOnMap(dev);
                          setCurrentTab('tracking');
                        }}
                      >
                        Map
                      </WTButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WTPanel>

      {/* Assign Device Modal */}
      <WTModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="ASSIGN DEVICE TO WORKFORCE"
        subtitle={selectedDeviceToAssign ? `${selectedDeviceToAssign.name} (${selectedDeviceToAssign.serialNumber})` : ''}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">SELECT EMPLOYEE</label>
            <select
              value={assignEmployeeId}
              onChange={e => setAssignEmployeeId(e.target.value)}
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            >
              <option value="">-- Unassigned (Return to Hardware Depot) --</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.department} - {e.id})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-[rgba(90,150,220,0.16)]">
            <WTButton variant="ghost" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </WTButton>
            <WTButton type="submit" variant="primary">
              UPDATE ASSIGNMENT
            </WTButton>
          </div>
        </form>
      </WTModal>

      {/* Add Device Modal */}
      <WTModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="REGISTER NEW HARDWARE ASSET"
        subtitle="Register corporate laptop, mobile or tracker asset"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">DEVICE NAME *</label>
            <input
              type="text"
              required
              value={newDev.name}
              onChange={e => setNewDev({ ...newDev, name: e.target.value })}
              placeholder="e.g. MacBook Pro 14 M3"
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">SERIAL NUMBER *</label>
              <input
                type="text"
                required
                value={newDev.serialNumber}
                onChange={e => setNewDev({ ...newDev, serialNumber: e.target.value })}
                placeholder="e.g. C02FX912MD21"
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">TYPE</label>
              <select
                value={newDev.type}
                onChange={e => setNewDev({ ...newDev, type: e.target.value as DeviceType })}
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              >
                <option value="Laptop">Laptop</option>
                <option value="Mobile">Mobile</option>
                <option value="Tablet">Tablet</option>
                <option value="Scanner">Scanner</option>
                <option value="IoT Tracker">IoT Tracker</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">MODEL SPEC</label>
              <input
                type="text"
                value={newDev.model}
                onChange={e => setNewDev({ ...newDev, model: e.target.value })}
                placeholder="e.g. Apple M3 Max 32GB"
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">IP ADDRESS</label>
              <input
                type="text"
                value={newDev.ipAddress}
                onChange={e => setNewDev({ ...newDev, ipAddress: e.target.value })}
                placeholder="e.g. 192.168.1.104"
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-[rgba(90,150,220,0.16)]">
            <WTButton variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </WTButton>
            <WTButton type="submit" variant="primary">
              REGISTER HARDWARE
            </WTButton>
          </div>
        </form>
      </WTModal>
    </div>
  );
};
