import { User, Employee, Task, Project, Notification, CalendarEvent } from './types';

// Mock Users with hardcoded credentials
export const MOCK_USERS: User[] = [
  {
    id: 'user-1',
    email: 'admin@enterprise.com',
    password: 'admin123',
    name: 'Alexandra Chen',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alexandra',
    department: 'Executive',
    position: 'Chief Technology Officer',
    phone: '+1 (555) 100-0001',
    joinDate: '2020-01-15',
    status: 'active'
  },
  {
    id: 'user-2',
    email: 'manager@enterprise.com',
    password: 'manager123',
    name: 'Marcus Johnson',
    role: 'manager',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
    department: 'Engineering',
    position: 'Engineering Manager',
    phone: '+1 (555) 100-0002',
    joinDate: '2021-03-10',
    status: 'active'
  },
  {
    id: 'user-3',
    email: 'hr@enterprise.com',
    password: 'hr123',
    name: 'Sarah Williams',
    role: 'hr',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    department: 'Human Resources',
    position: 'HR Director',
    phone: '+1 (555) 100-0003',
    joinDate: '2020-06-20',
    status: 'active'
  },
  {
    id: 'user-4',
    email: 'employee@enterprise.com',
    password: 'employee123',
    name: 'James Rodriguez',
    role: 'employee',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    department: 'Engineering',
    position: 'Senior Developer',
    phone: '+1 (555) 100-0004',
    joinDate: '2022-01-05',
    status: 'active'
  }
];

// Mock Employees
export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    userId: 'user-1',
    name: 'Alexandra Chen',
    email: 'admin@enterprise.com',
    department: 'Executive',
    position: 'Chief Technology Officer',
    salary: 250000,
    startDate: '2020-01-15',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alexandra',
    phone: '+1 (555) 100-0001',
    skills: ['Leadership', 'Strategy', 'Architecture', 'Cloud', 'AI/ML'],
    performance: 98,
    reportsTo: null
  },
  {
    id: 'emp-2',
    userId: 'user-2',
    name: 'Marcus Johnson',
    email: 'manager@enterprise.com',
    department: 'Engineering',
    position: 'Engineering Manager',
    salary: 180000,
    startDate: '2021-03-10',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
    phone: '+1 (555) 100-0002',
    skills: ['Team Management', 'Agile', 'React', 'Node.js', 'AWS'],
    performance: 92,
    reportsTo: 'emp-1'
  },
  {
    id: 'emp-3',
    userId: 'user-3',
    name: 'Sarah Williams',
    email: 'hr@enterprise.com',
    department: 'Human Resources',
    position: 'HR Director',
    salary: 150000,
    startDate: '2020-06-20',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    phone: '+1 (555) 100-0003',
    skills: ['Recruitment', 'Employee Relations', 'Compensation', 'Training', 'Compliance'],
    performance: 95,
    reportsTo: 'emp-1'
  },
  {
    id: 'emp-4',
    userId: 'user-4',
    name: 'James Rodriguez',
    email: 'employee@enterprise.com',
    department: 'Engineering',
    position: 'Senior Developer',
    salary: 130000,
    startDate: '2022-01-05',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    phone: '+1 (555) 100-0004',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    performance: 88,
    reportsTo: 'emp-2'
  },
  {
    id: 'emp-5',
    userId: 'user-5',
    name: 'Emily Zhang',
    email: 'emily@enterprise.com',
    department: 'Design',
    position: 'Lead Designer',
    salary: 125000,
    startDate: '2021-09-15',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    phone: '+1 (555) 100-0005',
    skills: ['UI/UX', 'Figma', 'Design Systems', 'Prototyping', 'User Research'],
    performance: 94,
    reportsTo: 'emp-2'
  },
  {
    id: 'emp-6',
    userId: 'user-6',
    name: 'David Kim',
    email: 'david@enterprise.com',
    department: 'Engineering',
    position: 'DevOps Engineer',
    salary: 140000,
    startDate: '2021-11-01',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    phone: '+1 (555) 100-0006',
    skills: ['Kubernetes', 'AWS', 'Terraform', 'CI/CD', 'Linux'],
    performance: 91,
    reportsTo: 'emp-2'
  },
  {
    id: 'emp-7',
    userId: 'user-7',
    name: 'Lisa Park',
    email: 'lisa@enterprise.com',
    department: 'Marketing',
    position: 'Marketing Manager',
    salary: 120000,
    startDate: '2022-03-20',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
    phone: '+1 (555) 100-0007',
    skills: ['Digital Marketing', 'SEO', 'Content Strategy', 'Analytics', 'Social Media'],
    performance: 87,
    reportsTo: 'emp-1'
  },
  {
    id: 'emp-8',
    userId: 'user-8',
    name: 'Michael Brown',
    email: 'michael@enterprise.com',
    department: 'Sales',
    position: 'Sales Director',
    salary: 160000,
    startDate: '2020-08-10',
    status: 'on-leave',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    phone: '+1 (555) 100-0008',
    skills: ['B2B Sales', 'Negotiation', 'CRM', 'Pipeline Management', 'Presentations'],
    performance: 96,
    reportsTo: 'emp-1'
  }
];

// Mock Projects
export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Enterprise Platform v2.0',
    description: 'Complete overhaul of the enterprise platform with new microservices architecture',
    status: 'active',
    progress: 68,
    startDate: '2024-01-15',
    endDate: '2024-08-30',
    budget: 500000,
    spent: 340000,
    teamIds: ['emp-2', 'emp-4', 'emp-5', 'emp-6'],
    managerId: 'emp-2',
    tasks: ['task-1', 'task-2', 'task-3', 'task-4']
  },
  {
    id: 'proj-2',
    name: 'Mobile App Launch',
    description: 'Native mobile application for iOS and Android platforms',
    status: 'active',
    progress: 45,
    startDate: '2024-03-01',
    endDate: '2024-10-15',
    budget: 300000,
    spent: 135000,
    teamIds: ['emp-4', 'emp-5'],
    managerId: 'emp-2',
    tasks: ['task-5', 'task-6', 'task-7']
  },
  {
    id: 'proj-3',
    name: 'HR System Modernization',
    description: 'Upgrading HR systems with AI-powered recruitment and analytics',
    status: 'planning',
    progress: 15,
    startDate: '2024-05-01',
    endDate: '2024-12-31',
    budget: 200000,
    spent: 30000,
    teamIds: ['emp-3', 'emp-4'],
    managerId: 'emp-3',
    tasks: ['task-8', 'task-9']
  },
  {
    id: 'proj-4',
    name: 'Cloud Migration',
    description: 'Migrating on-premise infrastructure to AWS cloud',
    status: 'active',
    progress: 82,
    startDate: '2024-02-01',
    endDate: '2024-06-30',
    budget: 400000,
    spent: 328000,
    teamIds: ['emp-6', 'emp-4'],
    managerId: 'emp-2',
    tasks: ['task-10', 'task-11', 'task-12']
  },
  {
    id: 'proj-5',
    name: 'Marketing Automation',
    description: 'Implementing marketing automation platform with personalization',
    status: 'on-hold',
    progress: 30,
    startDate: '2024-04-01',
    endDate: '2024-09-30',
    budget: 150000,
    spent: 45000,
    teamIds: ['emp-7'],
    managerId: 'emp-7',
    tasks: ['task-13']
  }
];

// Mock Tasks
export const MOCK_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Design System Components',
    description: 'Create reusable design system components for the new platform',
    status: 'done',
    priority: 'high',
    assigneeId: 'emp-5',
    projectId: 'proj-1',
    dueDate: '2024-04-15',
    createdAt: '2024-02-01',
    updatedAt: '2024-04-10',
    tags: ['design', 'ui', 'components'],
    estimatedHours: 80,
    loggedHours: 76
  },
  {
    id: 'task-2',
    title: 'API Gateway Implementation',
    description: 'Implement API gateway with rate limiting and authentication',
    status: 'in-progress',
    priority: 'urgent',
    assigneeId: 'emp-4',
    projectId: 'proj-1',
    dueDate: '2024-05-20',
    createdAt: '2024-03-01',
    updatedAt: '2024-05-01',
    tags: ['backend', 'api', 'security'],
    estimatedHours: 120,
    loggedHours: 85
  },
  {
    id: 'task-3',
    title: 'Database Migration Scripts',
    description: 'Write migration scripts for PostgreSQL to new schema',
    status: 'review',
    priority: 'high',
    assigneeId: 'emp-4',
    projectId: 'proj-1',
    dueDate: '2024-05-10',
    createdAt: '2024-03-15',
    updatedAt: '2024-05-05',
    tags: ['database', 'migration', 'postgresql'],
    estimatedHours: 40,
    loggedHours: 38
  },
  {
    id: 'task-4',
    title: 'CI/CD Pipeline Setup',
    description: 'Configure GitHub Actions for automated testing and deployment',
    status: 'in-progress',
    priority: 'medium',
    assigneeId: 'emp-6',
    projectId: 'proj-1',
    dueDate: '2024-05-25',
    createdAt: '2024-04-01',
    updatedAt: '2024-05-02',
    tags: ['devops', 'ci-cd', 'automation'],
    estimatedHours: 60,
    loggedHours: 35
  },
  {
    id: 'task-5',
    title: 'Mobile UI Wireframes',
    description: 'Create wireframes for all mobile app screens',
    status: 'done',
    priority: 'high',
    assigneeId: 'emp-5',
    projectId: 'proj-2',
    dueDate: '2024-04-01',
    createdAt: '2024-03-05',
    updatedAt: '2024-03-28',
    tags: ['design', 'mobile', 'wireframes'],
    estimatedHours: 50,
    loggedHours: 48
  },
  {
    id: 'task-6',
    title: 'React Native Setup',
    description: 'Initialize React Native project with proper configuration',
    status: 'in-progress',
    priority: 'high',
    assigneeId: 'emp-4',
    projectId: 'proj-2',
    dueDate: '2024-05-15',
    createdAt: '2024-04-01',
    updatedAt: '2024-05-01',
    tags: ['mobile', 'react-native', 'setup'],
    estimatedHours: 30,
    loggedHours: 22
  },
  {
    id: 'task-7',
    title: 'Push Notification Integration',
    description: 'Integrate Firebase Cloud Messaging for push notifications',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'emp-4',
    projectId: 'proj-2',
    dueDate: '2024-06-01',
    createdAt: '2024-04-15',
    updatedAt: '2024-04-15',
    tags: ['mobile', 'notifications', 'firebase'],
    estimatedHours: 25,
    loggedHours: 0
  },
  {
    id: 'task-8',
    title: 'HR Requirements Gathering',
    description: 'Document all requirements for the new HR system',
    status: 'in-progress',
    priority: 'high',
    assigneeId: 'emp-3',
    projectId: 'proj-3',
    dueDate: '2024-05-30',
    createdAt: '2024-05-01',
    updatedAt: '2024-05-10',
    tags: ['hr', 'requirements', 'documentation'],
    estimatedHours: 40,
    loggedHours: 20
  },
  {
    id: 'task-9',
    title: 'AI Recruitment Module Design',
    description: 'Design AI-powered recruitment screening module',
    status: 'backlog',
    priority: 'medium',
    assigneeId: 'emp-5',
    projectId: 'proj-3',
    dueDate: '2024-07-15',
    createdAt: '2024-05-05',
    updatedAt: '2024-05-05',
    tags: ['ai', 'hr', 'design'],
    estimatedHours: 60,
    loggedHours: 0
  },
  {
    id: 'task-10',
    title: 'VPC Configuration',
    description: 'Set up VPC with proper subnets and security groups',
    status: 'done',
    priority: 'urgent',
    assigneeId: 'emp-6',
    projectId: 'proj-4',
    dueDate: '2024-03-15',
    createdAt: '2024-02-01',
    updatedAt: '2024-03-10',
    tags: ['aws', 'networking', 'security'],
    estimatedHours: 35,
    loggedHours: 32
  },
  {
    id: 'task-11',
    title: 'EKS Cluster Setup',
    description: 'Deploy Kubernetes cluster on AWS EKS',
    status: 'done',
    priority: 'high',
    assigneeId: 'emp-6',
    projectId: 'proj-4',
    dueDate: '2024-04-30',
    createdAt: '2024-03-01',
    updatedAt: '2024-04-25',
    tags: ['aws', 'kubernetes', 'infrastructure'],
    estimatedHours: 80,
    loggedHours: 85
  },
  {
    id: 'task-12',
    title: 'Data Migration to RDS',
    description: 'Migrate production database to AWS RDS',
    status: 'in-progress',
    priority: 'urgent',
    assigneeId: 'emp-6',
    projectId: 'proj-4',
    dueDate: '2024-06-15',
    createdAt: '2024-05-01',
    updatedAt: '2024-05-12',
    tags: ['aws', 'database', 'migration'],
    estimatedHours: 50,
    loggedHours: 30
  },
  {
    id: 'task-13',
    title: 'HubSpot Integration',
    description: 'Integrate HubSpot for marketing automation',
    status: 'todo',
    priority: 'low',
    assigneeId: 'emp-7',
    projectId: 'proj-5',
    dueDate: '2024-08-01',
    createdAt: '2024-04-01',
    updatedAt: '2024-04-01',
    tags: ['marketing', 'integration', 'automation'],
    estimatedHours: 40,
    loggedHours: 0
  }
];

// Mock Notifications
export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    type: 'task',
    title: 'Task Assigned',
    message: 'You have been assigned to "API Gateway Implementation"',
    read: false,
    createdAt: new Date().toISOString(),
    userId: 'user-4',
    actionUrl: '/tasks'
  },
  {
    id: 'notif-2',
    type: 'success',
    title: 'Project Milestone',
    message: 'Enterprise Platform v2.0 reached 68% completion',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    userId: 'user-2',
    actionUrl: '/projects'
  },
  {
    id: 'notif-3',
    type: 'warning',
    title: 'Deadline Approaching',
    message: 'Database Migration Scripts due in 2 days',
    read: true,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    userId: 'user-4',
    actionUrl: '/tasks'
  },
  {
    id: 'notif-4',
    type: 'info',
    title: 'Team Meeting',
    message: 'Weekly standup starts in 30 minutes',
    read: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    userId: 'user-2',
    actionUrl: '/calendar'
  },
  {
    id: 'notif-5',
    type: 'message',
    title: 'New Comment',
    message: 'Marcus commented on your task: "Great progress!"',
    read: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    userId: 'user-4',
    actionUrl: '/tasks'
  }
];

// Mock Calendar Events
export const MOCK_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'event-1',
    title: 'Sprint Planning',
    description: 'Q2 Sprint planning session',
    start: new Date().toISOString(),
    end: new Date(Date.now() + 7200000).toISOString(),
    type: 'meeting',
    attendees: ['emp-2', 'emp-4', 'emp-5', 'emp-6'],
    color: '#a855f7'
  },
  {
    id: 'event-2',
    title: 'Platform v2.0 Deadline',
    description: 'Final delivery deadline for Platform v2.0',
    start: new Date('2024-08-30').toISOString(),
    end: new Date('2024-08-30').toISOString(),
    type: 'deadline',
    attendees: ['emp-2', 'emp-4', 'emp-5', 'emp-6'],
    color: '#ef4444'
  },
  {
    id: 'event-3',
    title: 'Weekly Standup',
    description: 'Engineering team weekly standup',
    start: new Date(Date.now() + 86400000).toISOString(),
    end: new Date(Date.now() + 88200000).toISOString(),
    type: 'meeting',
    attendees: ['emp-2', 'emp-4', 'emp-5', 'emp-6'],
    color: '#06b6d4'
  },
  {
    id: 'event-4',
    title: 'Performance Reviews',
    description: 'Q2 performance review meetings',
    start: new Date(Date.now() + 172800000).toISOString(),
    end: new Date(Date.now() + 180000000).toISOString(),
    type: 'meeting',
    attendees: ['emp-1', 'emp-3'],
    color: '#22c55e'
  },
  {
    id: 'event-5',
    title: 'Independence Day',
    description: 'Company holiday',
    start: new Date('2024-07-04').toISOString(),
    end: new Date('2024-07-04').toISOString(),
    type: 'holiday',
    attendees: [],
    color: '#f59e0b'
  }
];

// Dashboard Metrics
export const DASHBOARD_METRICS = {
  totalTasks: 13,
  completedTasks: 4,
  activeProjects: 3,
  totalEmployees: 8,
  totalBudget: 1550000,
  spentBudget: 878000,
  averagePerformance: 92.6,
  taskCompletionRate: 30.8
};

// Chart Data
export const TASK_DISTRIBUTION_DATA = [
  { name: 'Backlog', value: 1, fill: '#94a3b8' },
  { name: 'To Do', value: 2, fill: '#f59e0b' },
  { name: 'In Progress', value: 5, fill: '#06b6d4' },
  { name: 'Review', value: 1, fill: '#a855f7' },
  { name: 'Done', value: 4, fill: '#22c55e' }
];

export const PROJECT_PROGRESS_DATA = [
  { name: 'Platform v2.0', progress: 68, budget: 68 },
  { name: 'Mobile App', progress: 45, budget: 45 },
  { name: 'HR System', progress: 15, budget: 15 },
  { name: 'Cloud Migration', progress: 82, budget: 82 },
  { name: 'Marketing', progress: 30, budget: 30 }
];

export const MONTHLY_ACTIVITY_DATA = [
  { month: 'Jan', tasks: 12, completed: 8 },
  { month: 'Feb', tasks: 18, completed: 14 },
  { month: 'Mar', tasks: 24, completed: 20 },
  { month: 'Apr', tasks: 15, completed: 12 },
  { month: 'May', tasks: 20, completed: 15 },
  { month: 'Jun', tasks: 22, completed: 18 }
];

export const DEPARTMENT_DATA = [
  { name: 'Engineering', employees: 4, budget: 450000 },
  { name: 'Design', employees: 1, budget: 125000 },
  { name: 'HR', employees: 1, budget: 150000 },
  { name: 'Marketing', employees: 1, budget: 120000 },
  { name: 'Sales', employees: 1, budget: 160000 }
];
