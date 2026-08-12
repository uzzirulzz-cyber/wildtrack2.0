export type UserRole = 'Admin' | 'Manager' | 'HR' | 'Employee';

export type NavTab = 
  | 'dashboard'
  | 'employees'
  | 'attendance'
  | 'leave'
  | 'devices'
  | 'tracking'
  | 'device-assignment'
  | 'security'
  | 'audit-logs'
  | 'reports'
  | 'analytics'
  | 'employee-portal'
  | 'my-device'
  | 'my-attendance'
  | 'settings';

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'LOW_BATTERY' | 'UNASSIGNED';
export type DeviceType = 'Laptop' | 'Mobile' | 'Tablet' | 'Scanner' | 'IoT Tracker';

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  serialNumber: string;
  model: string;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  status: DeviceStatus;
  battery: number;
  lastSeen: string;
  locationName: string;
  lat: number;
  lng: number;
  ipAddress: string;
  network: string;
  osVersion: string;
  encryptionStatus: 'ENCRYPTED' | 'UNENCRYPTED' | 'CHECKING';
  lastPingMs?: number;
}

export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE' | 'SUSPENDED';

export interface Employee {
  id: string;
  name: string;
  email: string;
  avatar: string;
  department: string;
  designation: string;
  role: UserRole;
  status: EmployeeStatus;
  location: string;
  assignedDeviceId?: string;
  assignedDeviceName?: string;
  checkInStatus: 'CHECKED_IN' | 'CHECKED_OUT' | 'ON_LEAVE' | 'ABSENT';
  lastCheckInTime?: string;
  phone: string;
  joinedDate: string;
}

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'ON_LEAVE';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  location: string;
  status: AttendanceStatus;
  verificationMethod: 'Geofence GPS' | 'Biometric' | 'Device IP' | 'Manual Override';
  hoursWorked?: number;
}

export type LeaveType = 'Vacation' | 'Sick Leave' | 'Personal' | 'Remote Work' | 'Parental';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  reviewedBy?: string;
}

export type SecurityLevel = 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  resource: string;
  ip: string;
  status: SecurityLevel;
  details: string;
}

export interface WTNotification {
  id: string;
  title: string;
  message: string;
  category: 'SECURITY' | 'DEVICES' | 'ATTENDANCE' | 'SYSTEM';
  timestamp: string;
  read: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}
