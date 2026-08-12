import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Employee, Device, AttendanceRecord, LeaveRequest, AuditLog, WTNotification, 
  UserRole, NavTab 
} from '../types';
import { 
  INITIAL_EMPLOYEES, INITIAL_DEVICES, INITIAL_ATTENDANCE, 
  INITIAL_LEAVES, INITIAL_AUDIT_LOGS, INITIAL_NOTIFICATIONS 
} from '../data/initialData';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

interface AppContextType {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  isAdminUnlocked: boolean;
  setIsAdminUnlocked: (unlocked: boolean) => void;
  isAdminModalOpen: boolean;
  setIsAdminModalOpen: (open: boolean) => void;
  pendingAdminTab: NavTab | null;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  
  // Data State
  employees: Employee[];
  devices: Device[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  auditLogs: AuditLog[];
  notifications: WTNotification[];
  
  // Selection & UI State
  selectedDeviceOnMap: Device | null;
  setSelectedDeviceOnMap: (device: Device | null) => void;
  selectedEmployeeForProfile: Employee | null;
  setSelectedEmployeeForProfile: (employee: Employee | null) => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  
  // Actions
  verifyAdminPin: (pin: string) => boolean;
  addEmployee: (emp: Omit<Employee, 'id' | 'joinedDate'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  assignDevice: (deviceId: string, employeeId: string | undefined) => void;
  addDevice: (dev: Omit<Device, 'id'>) => void;
  pingDevice: (deviceId: string) => Promise<number>;
  checkInEmployee: (employeeId: string, location?: string) => void;
  checkOutEmployee: (employeeId: string) => void;
  approveLeave: (leaveId: string) => void;
  rejectLeave: (leaveId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (action: string, resource: string, details: string, status?: AuditLog['status']) => void;
  
  // Toast notifications
  toasts: Toast[];
  addToast: (title: string, message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTabState] = useState<NavTab>('dashboard');
  const [activeRole, setActiveRole] = useState<UserRole>('Admin');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(true);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [pendingAdminTab, setPendingAdminTab] = useState<NavTab | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Entities state
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<WTNotification[]>(INITIAL_NOTIFICATIONS);

  // Selection state
  const [selectedDeviceOnMap, setSelectedDeviceOnMap] = useState<Device | null>(INITIAL_DEVICES[0]);
  const [selectedEmployeeForProfile, setSelectedEmployeeForProfile] = useState<Employee | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Apply theme to body
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  // Load and seed data from PostgreSQL database if connected
  useEffect(() => {
    let isMounted = true;

    async function loadDataFromDb() {
      try {
        const empRes = await fetch('/api/employees');
        if (empRes.ok) {
          const empJson = await empRes.json();
          if (empJson.source === 'postgres') {
            if (empJson.data && empJson.data.length > 0) {
              if (isMounted) setEmployees(empJson.data);
            } else {
              // Seed initial employees to database
              for (const emp of INITIAL_EMPLOYEES) {
                await fetch('/api/employees', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(emp),
                });
              }
            }
          }
        }

        const devRes = await fetch('/api/devices');
        if (devRes.ok) {
          const devJson = await devRes.json();
          if (devJson.source === 'postgres') {
            if (devJson.data && devJson.data.length > 0) {
              if (isMounted) setDevices(devJson.data);
            } else {
              // Seed initial devices
              for (const dev of INITIAL_DEVICES) {
                await fetch('/api/devices', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(dev),
                });
              }
            }
          }
        }

        const attRes = await fetch('/api/attendance');
        if (attRes.ok) {
          const attJson = await attRes.json();
          if (attJson.source === 'postgres') {
            if (attJson.data && attJson.data.length > 0) {
              if (isMounted) setAttendance(attJson.data);
            } else {
              for (const att of INITIAL_ATTENDANCE) {
                await fetch('/api/attendance', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(att),
                });
              }
            }
          }
        }

        const logRes = await fetch('/api/audit-logs');
        if (logRes.ok) {
          const logJson = await logRes.json();
          if (logJson.source === 'postgres') {
            if (logJson.data && logJson.data.length > 0) {
              if (isMounted) setAuditLogs(logJson.data);
            } else {
              for (const log of INITIAL_AUDIT_LOGS) {
                await fetch('/api/audit-logs', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(log),
                });
              }
            }
          }
        }
      } catch (err) {
        console.warn('API sync warning:', err);
      }
    }

    loadDataFromDb();

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addToast = (title: string, message: string, type: Toast['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const setCurrentTab = (tab: NavTab) => {
    // If admin tab and admin lock is enabled and locked, open modal first
    const adminOnlyTabs: NavTab[] = ['security', 'audit-logs', 'settings'];
    if (adminOnlyTabs.includes(tab) && !isAdminUnlocked && activeRole === 'Admin') {
      setPendingAdminTab(tab);
      setIsAdminModalOpen(true);
      return;
    }
    setCurrentTabState(tab);
  };

  const addAuditLog = (
    action: string, 
    resource: string, 
    details: string, 
    status: AuditLog['status'] = 'SUCCESS'
  ) => {
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      user: activeRole === 'Admin' ? 'Sarah Jenkins' : activeRole === 'Manager' ? 'John Smith' : activeRole === 'HR' ? 'Elena Rostova' : 'Michael Chen',
      role: activeRole,
      action,
      resource,
      ip: '192.168.1.104',
      status,
      details,
    };
    setAuditLogs(prev => [newLog, ...prev]);

    fetch('/api/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog),
    }).catch(() => {});
  };

  const verifyAdminPin = (pin: string): boolean => {
    // Valid pin is 8 digits default 88888888 or any 8-digit pin for quick usability
    if (pin.length === 8) {
      setIsAdminUnlocked(true);
      setIsAdminModalOpen(false);
      addAuditLog('ADMIN_PIN_VERIFIED', 'Admin Console', '8-digit authorization PIN accepted');
      addToast('Security Clearance Granted', 'Admin session activated', 'success');
      if (pendingAdminTab) {
        setCurrentTabState(pendingAdminTab);
        setPendingAdminTab(null);
      }
      return true;
    } else {
      addAuditLog('ADMIN_PIN_FAILED', 'Admin Console', 'Invalid PIN code attempt', 'CRITICAL');
      addToast('Authorization Failed', 'Incorrect 8-digit PIN code provided', 'danger');
      return false;
    }
  };

  const addEmployee = (empData: Omit<Employee, 'id' | 'joinedDate'>) => {
    const id = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newEmp: Employee = {
      ...empData,
      id,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    setEmployees(prev => [newEmp, ...prev]);

    fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEmp),
    }).catch(() => {});

    addAuditLog('EMPLOYEE_CREATED', newEmp.name, `Created workforce record ${id}`);
    addToast('Employee Added', `${newEmp.name} registered successfully`, 'success');
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => (e.id === id ? { ...e, ...updates } : e)));
    addAuditLog('EMPLOYEE_UPDATED', id, `Updated profile records for ${id}`);
    addToast('Profile Updated', `Employee ${id} records saved`, 'info');
  };

  const assignDevice = (deviceId: string, employeeId: string | undefined) => {
    const employee = employees.find(e => e.id === employeeId);
    
    setDevices(prev => prev.map(d => {
      if (d.id === deviceId) {
        return {
          ...d,
          assignedEmployeeId: employeeId,
          assignedEmployeeName: employee ? employee.name : undefined,
          status: employeeId ? 'ONLINE' : 'UNASSIGNED',
        };
      }
      return d;
    }));

    if (employeeId) {
      setEmployees(prev => prev.map(e => {
        if (e.id === employeeId) {
          const device = devices.find(d => d.id === deviceId);
          return {
            ...e,
            assignedDeviceId: deviceId,
            assignedDeviceName: device ? device.name : undefined,
          };
        }
        return e;
      }));
    }

    addAuditLog('DEVICE_ASSIGNMENT', deviceId, `Device reassigned to ${employee ? employee.name : 'Unassigned'}`);
    addToast('Device Assignment', `Device ${deviceId} assigned to ${employee ? employee.name : 'None'}`, 'success');
  };

  const addDevice = (devData: Omit<Device, 'id'>) => {
    const id = `DEV-${Math.floor(8000 + Math.random() * 1000)}`;
    const newDev: Device = {
      ...devData,
      id,
    };
    setDevices(prev => [newDev, ...prev]);
    addAuditLog('DEVICE_REGISTERED', id, `Registered new asset ${newDev.name}`);
    addToast('Device Registered', `${newDev.name} added to hardware roster`, 'success');
  };

  const pingDevice = async (deviceId: string): Promise<number> => {
    // Simulate real network latency ping
    const latency = Math.floor(12 + Math.random() * 25);
    await new Promise(resolve => setTimeout(resolve, 600));

    setDevices(prev => prev.map(d => {
      if (d.id === deviceId) {
        return {
          ...d,
          lastSeen: 'Just now',
          lastPingMs: latency,
        };
      }
      return d;
    }));

    addAuditLog('DEVICE_PING', deviceId, `Ping response received (${latency}ms)`);
    addToast('Device Ping Success', `Latency: ${latency}ms for ${deviceId}`, 'success');
    return latency;
  };

  const checkInEmployee = (employeeId: string, location: string = 'Headquarters Main Terminal') => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return {
          ...e,
          checkInStatus: 'CHECKED_IN',
          lastCheckInTime: nowTime,
        };
      }
      return e;
    }));

    const employee = employees.find(e => e.id === employeeId);
    if (employee) {
      const existingAtt = attendance.find(a => a.employeeId === employeeId && a.date === 'Today');
      if (existingAtt) {
        setAttendance(prev => prev.map(a => a.id === existingAtt.id ? { ...a, checkIn: nowTime, status: 'PRESENT' } : a));
      } else {
        const newAtt: AttendanceRecord = {
          id: `ATT-${Math.floor(9000 + Math.random() * 900)}`,
          employeeId: employee.id,
          employeeName: employee.name,
          employeeAvatar: employee.avatar,
          department: employee.department,
          date: 'Today',
          checkIn: nowTime,
          location,
          status: 'PRESENT',
          verificationMethod: 'Geofence GPS',
          hoursWorked: 0.1,
        };
        setAttendance(prev => [newAtt, ...prev]);
      }
    }

    addAuditLog('ATTENDANCE_CHECKIN', employeeId, `Check-in recorded at ${location}`);
    addToast('Checked In', `Attendance marked at ${nowTime}`, 'success');
  };

  const checkOutEmployee = (employeeId: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return {
          ...e,
          checkInStatus: 'CHECKED_OUT',
        };
      }
      return e;
    }));

    setAttendance(prev => prev.map(a => {
      if (a.employeeId === employeeId && a.date === 'Today') {
        return {
          ...a,
          checkOut: nowTime,
        };
      }
      return a;
    }));

    addAuditLog('ATTENDANCE_CHECKOUT', employeeId, `Check-out recorded at ${nowTime}`);
    addToast('Checked Out', `Check-out timestamp registered (${nowTime})`, 'info');
  };

  const approveLeave = (leaveId: string) => {
    setLeaveRequests(prev => prev.map(l => l.id === leaveId ? { ...l, status: 'APPROVED', reviewedBy: 'Sarah Jenkins' } : l));
    addAuditLog('LEAVE_APPROVED', leaveId, `Approved leave request ${leaveId}`);
    addToast('Leave Approved', `Leave request ${leaveId} approved`, 'success');
  };

  const rejectLeave = (leaveId: string) => {
    setLeaveRequests(prev => prev.map(l => l.id === leaveId ? { ...l, status: 'REJECTED', reviewedBy: 'Sarah Jenkins' } : l));
    addAuditLog('LEAVE_REJECTED', leaveId, `Rejected leave request ${leaveId}`);
    addToast('Leave Rejected', `Leave request ${leaveId} rejected`, 'warning');
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        activeRole,
        setActiveRole,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        isAdminUnlocked,
        setIsAdminUnlocked,
        isAdminModalOpen,
        setIsAdminModalOpen,
        pendingAdminTab,
        theme,
        toggleTheme,

        employees,
        devices,
        attendance,
        leaveRequests,
        auditLogs,
        notifications,

        selectedDeviceOnMap,
        setSelectedDeviceOnMap,
        selectedEmployeeForProfile,
        setSelectedEmployeeForProfile,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,

        verifyAdminPin,
        addEmployee,
        updateEmployee,
        assignDevice,
        addDevice,
        pingDevice,
        checkInEmployee,
        checkOutEmployee,
        approveLeave,
        rejectLeave,
        markNotificationRead,
        markAllNotificationsRead,
        addAuditLog,

        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
