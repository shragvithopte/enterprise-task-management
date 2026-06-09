// User Roles
export type UserRole = 'admin' | 'manager' | 'hr' | 'employee';

// User
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  avatar: string;
  department: string;
  position: string;
  phone: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'away';
}

// Task
export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  projectId: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  estimatedHours: number;
  loggedHours: number;
}

// Project
export type ProjectStatus = 'planning' | 'active' | 'in-progress' | 'on-hold' | 'completed';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  teamMembers: string[];
  managerId: string;
  tasks: string[];
}

// Employee
export interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  startDate: string;
  status: 'active' | 'inactive' | 'on-leave';
  avatar: string;
  phone: string;
  skills: string[];
  performance: number;
  reportsTo: string | null;
}

// Notification
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'task' | 'message';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  userId: string;
  actionUrl?: string;
}

// Calendar Event
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: 'meeting' | 'deadline' | 'event' | 'reminder';
  attendees?: string[];
  color: string;
  location?: string;
}

// Report
export interface ReportMetric {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

// Settings
export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    desktop: boolean;
    taskUpdates: boolean;
    projectUpdates: boolean;
    mentions: boolean;
  };
  privacy: {
    showEmail: boolean;
    showPhone: boolean;
    showActivity: boolean;
  };
}

// RBAC Permissions
export type Permission =
  | 'dashboard:view'
  | 'tasks:view'
  | 'tasks:create'
  | 'tasks:edit'
  | 'tasks:delete'
  | 'tasks:assign'
  | 'employees:view'
  | 'employees:create'
  | 'employees:edit'
  | 'employees:delete'
  | 'employees:salary'
  | 'projects:view'
  | 'projects:create'
  | 'projects:edit'
  | 'projects:delete'
  | 'projects:budget'
  | 'reports:view'
  | 'reports:export'
  | 'reports:analytics'
  | 'calendar:view'
  | 'calendar:create'
  | 'calendar:edit'
  | 'settings:view'
  | 'settings:edit'
  | 'settings:admin'
  | 'settings:system'
  | 'notifications:view'
  | 'search:global';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'dashboard:view',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:delete', 'tasks:assign',
    'employees:view', 'employees:create', 'employees:edit', 'employees:delete', 'employees:salary',
    'projects:view', 'projects:create', 'projects:edit', 'projects:delete', 'projects:budget',
    'reports:view', 'reports:export', 'reports:analytics',
    'calendar:view', 'calendar:create', 'calendar:edit',
    'settings:view', 'settings:edit', 'settings:admin', 'settings:system',
    'notifications:view', 'search:global'
  ],
  manager: [
    'dashboard:view',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:assign',
    'employees:view',
    'projects:view', 'projects:create', 'projects:edit',
    'reports:view', 'reports:export',
    'calendar:view', 'calendar:create', 'calendar:edit',
    'settings:view', 'settings:edit',
    'notifications:view', 'search:global'
  ],
  hr: [
    'dashboard:view',
    'tasks:view', 'tasks:create',
    'employees:view', 'employees:create', 'employees:edit', 'employees:salary',
    'projects:view',
    'reports:view', 'reports:export',
    'calendar:view', 'calendar:create',
    'settings:view', 'settings:edit',
    'notifications:view', 'search:global'
  ],
  employee: [
    'dashboard:view',
    'tasks:view', 'tasks:create', 'tasks:edit',
    'employees:view',
    'projects:view',
    'reports:view',
    'calendar:view',
    'settings:view', 'settings:edit',
    'notifications:view', 'search:global'
  ]
};
