'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  Users,
  DollarSign,
  CheckSquare,
  FolderKanban,
  Calendar,
  Clock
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
  LineChart,
  Line,
  Legend
} from 'recharts';
import { useTaskStore, useProjectStore, useEmployeeStore, useAuthStore } from '@/lib/stores';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { useCountUp } from '@/lib/hooks';

// Custom tooltip for all charts
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string; dataKey?: string; color?: string }[]; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong rounded-lg p-3 border border-border">
        <p className="text-sm font-medium text-foreground mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name || entry.dataKey}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

// Animated metric card
function MetricCard({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon,
  prefix = '',
  suffix = ''
}: { 
  title: string; 
  value: number; 
  change: number; 
  trend: 'up' | 'down';
  icon: React.ElementType;
  prefix?: string;
  suffix?: string;
}) {
  const animatedValue = useCountUp(value, 2000);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">
            {prefix}{animatedValue.toLocaleString()}{suffix}
          </p>
          <p className={`text-sm mt-1 flex items-center gap-1 ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change > 0 ? '+' : ''}{change}% from last month
          </p>
        </div>
        <div className="p-3 rounded-lg bg-purple-500/10">
          <Icon className="w-5 h-5 text-purple-400" />
        </div>
      </div>
    </motion.div>
  );
}

export function ReportsModule() {
  const [reportType, setReportType] = useState<'overview' | 'tasks' | 'projects' | 'team'>('overview');
  const tasks = useTaskStore(state => state.tasks);
  const projects = useProjectStore(state => state.projects);
  const employees = useEmployeeStore(state => state.employees);
  const hasPermission = useAuthStore(state => state.hasPermission);

  // Calculate metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const completionRate = Math.round((completedTasks / totalTasks) * 100);
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const totalBudget = projects.reduce((a, b) => a + b.budget, 0);
  const spentBudget = projects.reduce((a, b) => a + b.spent, 0);
  const avgPerformance = Math.round(employees.reduce((a, b) => a + b.performance, 0) / employees.length);

  // Chart data
  const tasksByStatusData = [
    { name: 'Backlog', value: tasks.filter(t => t.status === 'backlog').length, fill: '#94a3b8' },
    { name: 'To Do', value: tasks.filter(t => t.status === 'todo').length, fill: '#f59e0b' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, fill: '#06b6d4' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, fill: '#a855f7' },
    { name: 'Done', value: tasks.filter(t => t.status === 'done').length, fill: '#22c55e' },
  ];

  const monthlyTrend = [
    { month: 'Jan', tasks: 45, completed: 38, budget: 120000 },
    { month: 'Feb', tasks: 52, completed: 44, budget: 135000 },
    { month: 'Mar', tasks: 61, completed: 55, budget: 148000 },
    { month: 'Apr', tasks: 58, completed: 50, budget: 142000 },
    { month: 'May', tasks: 67, completed: 58, budget: 165000 },
    { month: 'Jun', tasks: totalTasks, completed: completedTasks, budget: spentBudget / 1000 },
  ];

  const projectProgressData = projects.map(p => ({
    name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
    progress: p.progress,
    budget: Math.round((p.spent / p.budget) * 100)
  }));

  const departmentData = [
    { name: 'Engineering', employees: 4, performance: 91, tasks: 8 },
    { name: 'Design', employees: 1, performance: 94, tasks: 3 },
    { name: 'HR', employees: 1, performance: 95, tasks: 2 },
    { name: 'Marketing', employees: 1, performance: 87, tasks: 1 },
    { name: 'Sales', employees: 1, performance: 96, tasks: 0 },
  ];

  const handleExport = () => {
    // Generate CSV content
    const csvContent = [
      ['Metric', 'Value'],
      ['Total Tasks', totalTasks],
      ['Completed Tasks', completedTasks],
      ['Completion Rate', `${completionRate}%`],
      ['Active Projects', activeProjects],
      ['Total Budget', `$${totalBudget.toLocaleString()}`],
      ['Spent Budget', `$${spentBudget.toLocaleString()}`],
      ['Team Members', employees.length],
      ['Avg Performance', `${avgPerformance}%`],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enterprise-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights into your organization</p>
        </div>
        
        <PermissionGuard permission="reports:export">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 gradient-bg rounded-lg text-white font-medium"
          >
            <Download className="w-4 h-4" />
            Export Report
          </motion.button>
        </PermissionGuard>
      </div>

      {/* Report Type Tabs */}
      <div className="flex gap-2 p-1 bg-secondary/30 rounded-xl w-fit">
        {[
          { id: 'overview', label: 'Overview', icon: FileText },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare },
          { id: 'projects', label: 'Projects', icon: FolderKanban },
          { id: 'team', label: 'Team', icon: Users },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as typeof reportType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              reportType === tab.id 
                ? 'gradient-bg text-white' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Task Completion" 
          value={completionRate} 
          change={5} 
          trend="up" 
          icon={CheckSquare}
          suffix="%"
        />
        <MetricCard 
          title="Active Projects" 
          value={activeProjects} 
          change={-10} 
          trend="down" 
          icon={FolderKanban}
        />
        <MetricCard 
          title="Budget Spent" 
          value={Math.round(spentBudget / 1000)} 
          change={12} 
          trend="up" 
          icon={DollarSign}
          prefix="$"
          suffix="K"
        />
        <MetricCard 
          title="Team Performance" 
          value={avgPerformance} 
          change={3} 
          trend="up" 
          icon={Users}
          suffix="%"
        />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Monthly Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="tasks" name="Created" stroke="#a855f7" fill="url(#taskGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="completed" name="Completed" stroke="#22c55e" fill="url(#completedGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Task Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Task Distribution</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={tasksByStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {tasksByStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {tasksByStatusData.map(entry => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.fill }} />
                  <span className="text-sm text-muted-foreground flex-1">{entry.name}</span>
                  <span className="text-sm font-medium">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Project Progress & Department Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Project Progress vs Budget</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectProgressData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={80} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Bar dataKey="progress" name="Progress %" fill="#a855f7" radius={[0, 4, 4, 0]} />
                <Bar dataKey="budget" name="Budget Used %" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold font-heading mb-4">Department Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="performance" name="Performance %" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7' }} />
                <Line type="monotone" dataKey="tasks" name="Active Tasks" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Summary Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6"
      >
        <h3 className="text-lg font-semibold font-heading mb-4">Project Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Project</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Progress</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Team Size</th>
                {hasPermission('projects:budget') && (
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Budget</th>
                )}
              </tr>
            </thead>
            <tbody>
              {projects.map(project => (
                <tr key={project.id} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="py-3 px-4 text-sm text-foreground font-medium">{project.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      project.status === 'active' ? 'bg-green-500/10 text-green-400' :
                      project.status === 'completed' ? 'bg-purple-500/10 text-purple-400' :
                      project.status === 'on-hold' ? 'bg-yellow-500/10 text-yellow-400' :
                      'bg-gray-500/10 text-gray-400'
                    }`}>
                      {project.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full gradient-bg" style={{ width: `${project.progress}%` }} />
                      </div>
                      <span className="text-sm text-foreground">{project.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-foreground">{project.teamIds.length}</td>
                  {hasPermission('projects:budget') && (
                    <td className="py-3 px-4 text-sm text-foreground">
                      ${project.spent.toLocaleString()} / ${project.budget.toLocaleString()}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
