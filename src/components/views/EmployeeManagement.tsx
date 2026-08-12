import React, { useState } from 'react';
import { 
  Users, UserPlus, Search, Filter, Laptop, Eye, Edit, ShieldCheck, 
  MapPin, CheckCircle2, X, Plus 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Employee, UserRole, EmployeeStatus } from '../../types';
import { 
  WTPanel, WTSectionHeader, WTButton, WTSearch, WTStatusBadge, 
  WTAvatar, WTModal 
} from '../common/WTComponents';
import { EmployeeProfileDrawer } from './EmployeeProfileDrawer';

export const EmployeeManagement: React.FC = () => {
  const { employees, addEmployee, setSelectedEmployeeForProfile, devices } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Employee Form State
  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    department: 'Operations & Intelligence',
    designation: 'Operations Specialist',
    role: 'Employee' as UserRole,
    status: 'ACTIVE' as EmployeeStatus,
    location: 'Headquarters - San Francisco, CA',
    phone: '+1 (555) 000-0000',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    checkInStatus: 'CHECKED_OUT' as const,
  });

  const departments = Array.from(new Set(employees.map(e => e.department)));

  const filteredEmployees = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || 
                          e.id.toLowerCase().includes(search.toLowerCase()) ||
                          e.department.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'ALL' || e.department === deptFilter;
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.email) return;
    addEmployee(newEmp);
    setIsAddModalOpen(false);
    setNewEmp({
      name: '',
      email: '',
      department: 'Operations & Intelligence',
      designation: 'Operations Specialist',
      role: 'Employee',
      status: 'ACTIVE',
      location: 'Headquarters - San Francisco, CA',
      phone: '+1 (555) 000-0000',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      checkInStatus: 'CHECKED_OUT',
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <WTSectionHeader
        title="EMPLOYEE MANAGEMENT"
        subtitle="Manage workforce records, roles, locations, and hardware allocations."
        badge={`${employees.length} TOTAL`}
      >
        <WTButton
          variant="primary"
          icon={UserPlus}
          onClick={() => setIsAddModalOpen(true)}
        >
          ADD EMPLOYEE
        </WTButton>
      </WTSectionHeader>

      {/* Search & Filter Bar */}
      <WTPanel className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <WTSearch
          value={search}
          onChange={setSearch}
          placeholder="Search by name, ID, or department..."
          className="w-full md:max-w-md"
        />

        <div className="flex items-center gap-3 overflow-x-auto text-xs font-semibold">
          {/* Department Filter */}
          <div className="flex items-center gap-1 bg-[#071322] p-1.5 rounded-xl border border-[rgba(90,150,220,0.18)]">
            <Filter className="w-3.5 h-3.5 text-[#3B9CFF] ml-1" />
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="bg-transparent text-[#F8FAFC] outline-none text-xs cursor-pointer font-medium"
            >
              <option value="ALL" className="bg-[#0B1728]">All Departments</option>
              {departments.map(d => (
                <option key={d} value={d} className="bg-[#0B1728]">{d}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#071322] p-1.5 rounded-xl border border-[rgba(90,150,220,0.18)]">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-transparent text-[#F8FAFC] outline-none text-xs cursor-pointer font-medium"
            >
              <option value="ALL" className="bg-[#0B1728]">All Statuses</option>
              <option value="ACTIVE" className="bg-[#0B1728]">ACTIVE</option>
              <option value="ON_LEAVE" className="bg-[#0B1728]">ON LEAVE</option>
              <option value="INACTIVE" className="bg-[#0B1728]">INACTIVE</option>
            </select>
          </div>
        </div>
      </WTPanel>

      {/* Employee Data Table */}
      <WTPanel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#071322] border-b border-[rgba(90,150,220,0.16)] text-[#64748B] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4 font-mono">ID</th>
                <th className="py-3.5 px-4">Department & Designation</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Assigned Device</th>
                <th className="py-3.5 px-4">Attendance</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(90,150,220,0.12)]">
              {filteredEmployees.map(emp => {
                const assignedDevice = devices.find(d => d.id === emp.assignedDeviceId);
                return (
                  <tr
                    key={emp.id}
                    className="hover:bg-[#1677FF]/10 transition-colors group cursor-pointer"
                    onClick={() => setSelectedEmployeeForProfile(emp)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <WTAvatar src={emp.avatar} name={emp.name} status={emp.status} />
                        <div>
                          <div className="font-bold text-[#F8FAFC] group-hover:text-[#3B9CFF] transition-colors">{emp.name}</div>
                          <div className="text-[11px] text-[#64748B]">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#3B9CFF] font-bold">{emp.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#F8FAFC]">{emp.designation}</div>
                      <div className="text-[10px] text-[#94A3B8]">{emp.department}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <WTStatusBadge status={emp.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      {assignedDevice ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#101F34] border border-[rgba(90,150,220,0.2)] text-[#F8FAFC]">
                          <Laptop className="w-3.5 h-3.5 text-[#3B9CFF]" />
                          <span className="truncate max-w-[120px]">{assignedDevice.name}</span>
                        </span>
                      ) : (
                        <span className="text-[#64748B] italic">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <WTStatusBadge status={emp.checkInStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <WTButton
                        size="sm"
                        variant="ghost"
                        icon={Eye}
                        onClick={() => setSelectedEmployeeForProfile(emp)}
                      >
                        Profile
                      </WTButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </WTPanel>

      {/* Add Employee Modal */}
      <WTModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="REGISTER NEW EMPLOYEE"
        subtitle="Add a new workforce record to WildTrack Enterprise"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">FULL NAME *</label>
            <input
              type="text"
              required
              value={newEmp.name}
              onChange={e => setNewEmp({ ...newEmp, name: e.target.value })}
              placeholder="e.g. Alex Morgan"
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">ENTERPRISE EMAIL *</label>
            <input
              type="email"
              required
              value={newEmp.email}
              onChange={e => setNewEmp({ ...newEmp, email: e.target.value })}
              placeholder="e.g. a.morgan@wildtrack.io"
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">DEPARTMENT</label>
              <select
                value={newEmp.department}
                onChange={e => setNewEmp({ ...newEmp, department: e.target.value })}
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              >
                <option value="Operations & Intelligence">Operations & Intelligence</option>
                <option value="Cybersecurity Operations">Cybersecurity Operations</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Field Logistics">Field Logistics</option>
                <option value="DevOps & Infrastructure">DevOps & Infrastructure</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">ROLE</label>
              <select
                value={newEmp.role}
                onChange={e => setNewEmp({ ...newEmp, role: e.target.value as UserRole })}
                className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
              >
                <option value="Employee">Employee</option>
                <option value="Manager">Manager</option>
                <option value="HR">HR</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">DESIGNATION</label>
            <input
              type="text"
              value={newEmp.designation}
              onChange={e => setNewEmp({ ...newEmp, designation: e.target.value })}
              placeholder="e.g. Senior Systems Analyst"
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#94A3B8] mb-1">LOCATION NODE</label>
            <input
              type="text"
              value={newEmp.location}
              onChange={e => setNewEmp({ ...newEmp, location: e.target.value })}
              placeholder="e.g. San Francisco HQ"
              className="w-full px-3 py-2 bg-[#071322] border border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-[rgba(90,150,220,0.16)]">
            <WTButton variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </WTButton>
            <WTButton type="submit" variant="primary">
              REGISTER WORKFORCE RECORD
            </WTButton>
          </div>
        </form>
      </WTModal>

      {/* Drawer */}
      <EmployeeProfileDrawer />
    </div>
  );
};
