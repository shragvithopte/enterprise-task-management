import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Task, Project, Employee, Notification, CalendarEvent, UserSettings, Permission, ROLE_PERMISSIONS } from './types';
import { MOCK_USERS, MOCK_TASKS, MOCK_PROJECTS, MOCK_EMPLOYEES, MOCK_NOTIFICATIONS, MOCK_CALENDAR_EVENTS } from './mock-data';

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
        
        const user = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (user) {
          set({ user, isAuthenticated: true, isLoading: false });
          return true;
        }
        set({ error: 'Invalid email or password', isLoading: false });
        return false;
      },
      logout: () => {
        set({ user: null, isAuthenticated: false, error: null });
      },
      hasPermission: (permission: Permission) => {
        const { user } = get();
        if (!user) return false;
        return ROLE_PERMISSIONS[user.role].includes(permission);
      }
    }),
    { name: 'auth-storage' }
  )
);

// Task Store
interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: Task['status']) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  getTasksByProject: (projectId: string) => Task[];
  getTasksByAssignee: (assigneeId: string) => Task[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: MOCK_TASKS,
  isLoading: false,
  addTask: (task) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    set(state => ({ tasks: [...state.tasks, newTask] }));
  },
  updateTask: (id, updates) => {
    set(state => ({
      tasks: state.tasks.map(task => 
        task.id === id ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
      )
    }));
  },
  deleteTask: (id) => {
    set(state => ({ tasks: state.tasks.filter(task => task.id !== id) }));
  },
  moveTask: (id, status) => {
    set(state => ({
      tasks: state.tasks.map(task =>
        task.id === id ? { ...task, status, updatedAt: new Date().toISOString() } : task
      )
    }));
  },
  getTasksByStatus: (status) => get().tasks.filter(task => task.status === status),
  getTasksByProject: (projectId) => get().tasks.filter(task => task.projectId === projectId),
  getTasksByAssignee: (assigneeId) => get().tasks.filter(task => task.assigneeId === assigneeId)
}));

// Project Store
interface ProjectState {
  projects: Project[];
  isLoading: boolean;
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProjectById: (id: string) => Project | undefined;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: MOCK_PROJECTS,
  isLoading: false,
  addProject: (project) => {
    const newProject: Project = {
      ...project,
      id: `proj-${Date.now()}`
    };
    set(state => ({ projects: [...state.projects, newProject] }));
  },
  updateProject: (id, updates) => {
    set(state => ({
      projects: state.projects.map(project => 
        project.id === id ? { ...project, ...updates } : project
      )
    }));
  },
  deleteProject: (id) => {
    set(state => ({ projects: state.projects.filter(project => project.id !== id) }));
  },
  getProjectById: (id) => get().projects.find(project => project.id === id)
}));

// Employee Store
interface EmployeeState {
  employees: Employee[];
  isLoading: boolean;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: MOCK_EMPLOYEES,
  isLoading: false,
  addEmployee: (employee) => {
    const newEmployee: Employee = {
      ...employee,
      id: `emp-${Date.now()}`
    };
    set(state => ({ employees: [...state.employees, newEmployee] }));
  },
  updateEmployee: (id, updates) => {
    set(state => ({
      employees: state.employees.map(employee => 
        employee.id === id ? { ...employee, ...updates } : employee
      )
    }));
  },
  deleteEmployee: (id) => {
    set(state => ({ employees: state.employees.filter(employee => employee.id !== id) }));
  },
  getEmployeeById: (id) => get().employees.find(employee => employee.id === id)
}));

// Notification Store
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: MOCK_NOTIFICATIONS,
  unreadCount: MOCK_NOTIFICATIONS.filter(n => !n.read).length,
  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    set(state => ({
      notifications: [newNotification, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }));
  },
  markAsRead: (id) => {
    set(state => ({
      notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
      unreadCount: Math.max(0, state.unreadCount - 1)
    }));
  },
  markAllAsRead: () => {
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, read: true })),
      unreadCount: 0
    }));
  },
  deleteNotification: (id) => {
    const notification = get().notifications.find(n => n.id === id);
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id),
      unreadCount: notification && !notification.read ? state.unreadCount - 1 : state.unreadCount
    }));
  },
  clearAll: () => {
    set({ notifications: [], unreadCount: 0 });
  }
}));

// Calendar Store
interface CalendarState {
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  events: MOCK_CALENDAR_EVENTS,
  addEvent: (event) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: `event-${Date.now()}`
    };
    set(state => ({ events: [...state.events, newEvent] }));
  },
  updateEvent: (id, updates) => {
    set(state => ({
      events: state.events.map(event => 
        event.id === id ? { ...event, ...updates } : event
      )
    }));
  },
  deleteEvent: (id) => {
    set(state => ({ events: state.events.filter(event => event.id !== id) }));
  }
}));

// Navigation Store
interface NavigationState {
  activePage: string;
  setActivePage: (page: string) => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  activePage: 'dashboard',
  setActivePage: (page) => set({ activePage: page })
}));

// Settings Store
interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  accentColor: string;
  sidebarCollapsed: boolean;
  animations: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  desktopNotifications: boolean;
  soundEnabled: boolean;
  twoFactorEnabled: boolean;
  sessionTimeout: number;
  activityLogging: boolean;
  language: string;
  timezone: string;
  dateFormat: string;
  autoBackup: boolean;
  debugMode: boolean;
  maintenanceMode: boolean;
  apiRateLimit: number;
}

interface SettingsState {
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  accentColor: '#a855f7',
  sidebarCollapsed: false,
  animations: true,
  emailNotifications: true,
  pushNotifications: true,
  desktopNotifications: true,
  soundEnabled: true,
  twoFactorEnabled: false,
  sessionTimeout: 30,
  activityLogging: true,
  language: 'en',
  timezone: 'America/New_York',
  dateFormat: 'MM/DD/YYYY',
  autoBackup: true,
  debugMode: false,
  maintenanceMode: false,
  apiRateLimit: 100
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (updates) => {
        set(state => ({ settings: { ...state.settings, ...updates } }));
      }
    }),
    { name: 'settings-storage' }
  )
);

// UI Store for global UI state
interface UIState {
  sidebarOpen: boolean;
  searchOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSearch: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  searchOpen: false,
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSearch: () => set(state => ({ searchOpen: !state.searchOpen })),
  setSearchOpen: (open) => set({ searchOpen: open })
}));
