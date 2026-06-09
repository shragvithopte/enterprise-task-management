'use client';

import { motion } from 'framer-motion';
import { 
  CheckSquare, 
  Users, 
  FolderKanban, 
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { useCountUp } from '@/lib/hooks';
import { useAuthStore, useTaskStore, useProjectStore, useEmployeeStore } from '@/lib/stores';
import { 
  TASK_DISTRIBUTION_DATA, 
  PROJECT_PROGRESS_DATA, 
  MONTHLY_ACTIVITY_DATA,
  DEPARTMENT_DATA 
} from '@/lib/mock-data';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

// Animated metric card component
function MetricCard({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon,
  color 
}: { 
  title: string; 
  value: number; 
  change: number; 
  trend: 'up' | 'down' | 'stable';
  icon: React.ElementType;
  color: string;
}) {
  const animatedValue = useCountUp(value, 2000);
  
  return (
    <motion.div
      variants={item}
      className="glass rounded-2xl p-6 relative overflow-hidden group"
    >
      {/* Background gradient */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
        style={{ background: `linear-gradient(135deg, ${color}, transparent)` }}
      />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm">{title}</p>
          <h3 className="text-3xl font-bold font-heading mt-1 count-up">
            {animatedValue.toLocaleString()}
          </h3>
          <div className={`flex items-center gap-1 mt-2 text-sm ${
            trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-muted-foreground'
          }`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : trend === 'down' ? <TrendingDown className="w-4 h-4" /> : null}
            <span>{change > 0 ? '+' : ''}{change}% from last month</span>
          </div>
        </div>
        
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

// Custom tooltip for charts
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string; color?: string; dataKey?: string }[]; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong rounded-lg p-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name || entry.dataKey}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export function Dashboard() {
  const user = useAuthStore(state => state.user);
  const tasks = useTaskStore(state => state.tasks);
  const projects = useProjectStore(state => state.projects);
  const employees = useEmployeeStore(state => state.employees);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const totalEmployees = employees.length;

  const metrics = [
    { 
      title: 'Total Tasks', 
      value: totalTasks, 
      change: 12, 
      trend: 'up' as const, 
      icon: CheckSquare,
      color: '#a855f7'
    },
    { 
      title: 'Completed Tasks', 
      value: completedTasks, 
      change: 8, 
      trend: 'up' as const, 
      icon: Clock,
      color: '#22c55e'
    },
    { 
      title: 'Active Projects', 
      value: activeProjects, 
      change: -2, 
      trend: 'down' as const, 
      icon: FolderKanban,
      color: '#06b6d4'
    },
    { 
      title: 'Team Members', 
      value: totalEmployees, 
      change: 5, 
      trend: 'up' as const, 
      icon: Users,
      color: '#6366f1'
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 relative overflow-hidden"
      >
        <div className="relative z-10">
          <h1 className="text-2xl font-bold font-heading">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s what&apos;s happening with your projects today.
          </p>
        </div>
        
        {/* Decorative gradient */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-500/20 via-cyan-500/10 to-transparent rounded-full blur-3xl" />
      </motion.div>

      {/* Metrics grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </motion.div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Monthly Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ACTIVITY_DATA}>
                <defs>
                  <linearGradient id="taskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="tasks" 
                  stroke="#a855f7" 
                  fill="url(#taskGradient)"
                  strokeWidth={2}
                  name="Created"
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#06b6d4" 
                  fill="url(#completedGradient)"
                  strokeWidth={2}
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Task Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Task Distribution</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={TASK_DISTRIBUTION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {TASK_DISTRIBUTION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {TASK_DISTRIBUTION_DATA.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.fill }}
                  />
                  <span className="text-sm text-muted-foreground">{entry.name}</span>
                  <span className="ml-auto text-sm font-medium">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Project Progress</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PROJECT_PROGRESS_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="progress" 
                  fill="#a855f7" 
                  radius={[0, 4, 4, 0]}
                  name="Progress %"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Departments</h3>
          <div className="space-y-4">
            {DEPARTMENT_DATA.map((dept) => (
              <div key={dept.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{dept.name}</span>
                  <span className="text-muted-foreground">{dept.employees} members</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(dept.employees / 8) * 100}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                    className="h-full gradient-bg rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass rounded-2xl p-6"
      >
        <h3 className="text-lg font-semibold font-heading mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[
            { user: 'James Rodriguez', action: 'completed', target: 'API Gateway Implementation', time: '2 hours ago', color: '#22c55e' },
            { user: 'Emily Zhang', action: 'created', target: 'Mobile UI Wireframes', time: '4 hours ago', color: '#a855f7' },
            { user: 'David Kim', action: 'updated', target: 'EKS Cluster Setup', time: '5 hours ago', color: '#06b6d4' },
            { user: 'Marcus Johnson', action: 'commented on', target: 'CI/CD Pipeline Setup', time: '6 hours ago', color: '#6366f1' },
          ].map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-secondary/30 transition-colors"
            >
              <div 
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: activity.color }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium text-foreground">{activity.user}</span>
                  <span className="text-muted-foreground"> {activity.action} </span>
                  <span className="text-purple-400">{activity.target}</span>
                </p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
