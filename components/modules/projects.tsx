'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Calendar,
  Users,
  DollarSign,
  TrendingUp,
  X,
  Edit2,
  Trash2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useProjectStore, useEmployeeStore, useTaskStore, useAuthStore } from '@/lib/stores';
import { Project, ProjectStatus } from '@/lib/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { format, differenceInDays } from 'date-fns';

const projectSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  status: z.enum(['planning', 'active', 'on-hold', 'completed']),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  budget: z.number().min(1, 'Budget is required'),
  managerId: z.string().min(1, 'Manager is required'),
});

type ProjectForm = z.infer<typeof projectSchema>;

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bgColor: string }> = {
  planning: { label: 'Planning', color: '#94a3b8', bgColor: 'rgba(148, 163, 184, 0.1)' },
  active: { label: 'Active', color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)' },
  'on-hold': { label: 'On Hold', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
  completed: { label: 'Completed', color: '#a855f7', bgColor: 'rgba(168, 85, 247, 0.1)' },
};

// Project Card
function ProjectCard({ 
  project, 
  onClick 
}: { 
  project: Project; 
  onClick: () => void;
}) {
  const employees = useEmployeeStore(state => state.employees);
  const tasks = useTaskStore(state => state.tasks);
  const manager = employees.find(e => e.id === project.managerId);
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const completedTasks = projectTasks.filter(t => t.status === 'done').length;
  const daysLeft = differenceInDays(new Date(project.endDate), new Date());
  const hasPermission = useAuthStore(state => state.hasPermission);
  const canViewBudget = hasPermission('projects:budget');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="glass rounded-2xl p-6 cursor-pointer hover:border-purple-500/50 transition-all"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span 
              className="px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: STATUS_CONFIG[project.status].bgColor,
                color: STATUS_CONFIG[project.status].color
              }}
            >
              {STATUS_CONFIG[project.status].label}
            </span>
          </div>
          <h3 className="font-semibold text-foreground truncate">{project.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{project.description}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">{project.progress}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${project.progress}%` }}
            transition={{ duration: 1, delay: 0.2 }}
            className="h-full gradient-bg"
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="glass rounded-lg p-3">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" /> Days Left
          </p>
          <p className={`text-lg font-semibold ${daysLeft < 7 ? 'text-red-400' : daysLeft < 30 ? 'text-yellow-400' : 'text-foreground'}`}>
            {daysLeft > 0 ? daysLeft : 'Overdue'}
          </p>
        </div>
        <div className="glass rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Tasks</p>
          <p className="text-lg font-semibold">{completedTasks}/{projectTasks.length}</p>
        </div>
      </div>

      {/* Budget (if permission) */}
      {canViewBudget && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Budget
            </span>
            <span className="font-medium">${project.spent.toLocaleString()} / ${project.budget.toLocaleString()}</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className={`h-full ${(project.spent / project.budget) > 0.9 ? 'bg-red-500' : 'bg-cyan-500'}`}
              style={{ width: `${Math.min(100, (project.spent / project.budget) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          {manager && (
            <>
              <img 
                src={manager.avatar} 
                alt={manager.name}
                className="w-6 h-6 rounded-full border border-border"
              />
              <span className="text-sm text-muted-foreground">{manager.name}</span>
            </>
          )}
        </div>
        <div className="flex -space-x-2">
          {project.teamIds.slice(0, 3).map(id => {
            const member = employees.find(e => e.id === id);
            return member ? (
              <img 
                key={id}
                src={member.avatar} 
                alt={member.name}
                className="w-6 h-6 rounded-full border-2 border-card"
                title={member.name}
              />
            ) : null;
          })}
          {project.teamIds.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs border-2 border-card">
              +{project.teamIds.length - 3}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Project Detail Modal
function ProjectDetailModal({ 
  project, 
  onClose,
  onEdit,
  onDelete
}: { 
  project: Project;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const employees = useEmployeeStore(state => state.employees);
  const tasks = useTaskStore(state => state.tasks);
  const manager = employees.find(e => e.id === project.managerId);
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const hasPermission = useAuthStore(state => state.hasPermission);
  const canViewBudget = hasPermission('projects:budget');

  // Mock timeline data
  const timelineData = [
    { week: 'W1', progress: 10 },
    { week: 'W2', progress: 25 },
    { week: 'W3', progress: 35 },
    { week: 'W4', progress: 48 },
    { week: 'W5', progress: 58 },
    { week: 'W6', progress: project.progress },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-strong rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: STATUS_CONFIG[project.status].bgColor,
                    color: STATUS_CONFIG[project.status].color
                  }}
                >
                  {STATUS_CONFIG[project.status].label}
                </span>
              </div>
              <h2 className="text-xl font-bold font-heading text-foreground">{project.name}</h2>
              <p className="text-muted-foreground mt-1">{project.description}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Progress Chart */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-4">Progress Timeline</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(15, 15, 25, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="progress" 
                    stroke="#a855f7" 
                    fill="url(#progressGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="glass rounded-xl p-4 text-center">
              <TrendingUp className="w-5 h-5 mx-auto mb-2 text-purple-400" />
              <p className="text-2xl font-bold">{project.progress}%</p>
              <p className="text-xs text-muted-foreground">Complete</p>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <Clock className="w-5 h-5 mx-auto mb-2 text-cyan-400" />
              <p className="text-2xl font-bold">{differenceInDays(new Date(project.endDate), new Date())}</p>
              <p className="text-xs text-muted-foreground">Days Left</p>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <Users className="w-5 h-5 mx-auto mb-2 text-green-400" />
              <p className="text-2xl font-bold">{project.teamIds.length}</p>
              <p className="text-xs text-muted-foreground">Team Members</p>
            </div>
            {canViewBudget && (
              <div className="glass rounded-xl p-4 text-center">
                <DollarSign className="w-5 h-5 mx-auto mb-2 text-yellow-400" />
                <p className="text-2xl font-bold">{Math.round((project.spent / project.budget) * 100)}%</p>
                <p className="text-xs text-muted-foreground">Budget Used</p>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Timeline
              </p>
              <p className="text-foreground">
                {format(new Date(project.startDate), 'MMM d, yyyy')} - {format(new Date(project.endDate), 'MMM d, yyyy')}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Manager</p>
              {manager && (
                <div className="flex items-center gap-2">
                  <img src={manager.avatar} alt="" className="w-6 h-6 rounded-full" />
                  <p className="text-foreground">{manager.name}</p>
                </div>
              )}
            </div>
          </div>

          {/* Team */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Team Members</h3>
            <div className="flex flex-wrap gap-2">
              {project.teamIds.map(id => {
                const member = employees.find(e => e.id === id);
                return member ? (
                  <div 
                    key={id}
                    className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-lg"
                  >
                    <img src={member.avatar} alt="" className="w-5 h-5 rounded-full" />
                    <span className="text-sm">{member.name}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>

          {/* Tasks Summary */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Tasks ({projectTasks.length})</h3>
            <div className="grid grid-cols-5 gap-2">
              {['backlog', 'todo', 'in-progress', 'review', 'done'].map(status => {
                const count = projectTasks.filter(t => t.status === status).length;
                return (
                  <div key={status} className="text-center p-2 bg-secondary/50 rounded-lg">
                    <p className="text-lg font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground capitalize">{status.replace('-', ' ')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-end gap-3">
          <PermissionGuard permission="projects:edit">
            <button 
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          </PermissionGuard>
          <PermissionGuard permission="projects:delete">
            <button 
              onClick={onDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </PermissionGuard>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Create/Edit Project Modal
function ProjectFormModal({ 
  project,
  onClose,
  onSubmit
}: { 
  project?: Project;
  onClose: () => void;
  onSubmit: (data: ProjectForm) => void;
}) {
  const employees = useEmployeeStore(state => state.employees);
  const managers = employees.filter(e => ['Engineering', 'Design', 'Marketing', 'Executive'].includes(e.department));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: project ? {
      name: project.name,
      description: project.description,
      status: project.status,
      startDate: project.startDate,
      endDate: project.endDate,
      budget: project.budget,
      managerId: project.managerId,
    } : {
      status: 'planning',
      budget: 100000,
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-strong rounded-2xl w-full max-w-lg"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold font-heading text-foreground">
            {project ? 'Edit Project' : 'Create Project'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Name</label>
            <input
              {...register('name')}
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Project name"
            />
            {errors.name && (
              <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="Project description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select
                {...register('status')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Manager</label>
              <select
                {...register('managerId')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select manager</option>
                {managers.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
              <input
                {...register('startDate')}
                type="date"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">End Date</label>
              <input
                {...register('endDate')}
                type="date"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Budget ($)</label>
            <input
              {...register('budget', { valueAsNumber: true })}
              type="number"
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 gradient-bg rounded-lg text-sm font-medium text-white"
            >
              {isSubmitting ? 'Saving...' : project ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function ProjectsModule() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const { projects, addProject, updateProject, deleteProject } = useProjectStore();

  const filteredProjects = useMemo(() => {
    return projects.filter(proj => {
      const matchesSearch = 
        proj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proj.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = selectedStatus === 'all' || proj.status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, selectedStatus]);

  const handleFormSubmit = (data: ProjectForm) => {
    if (editingProject) {
      updateProject(editingProject.id, data);
    } else {
      addProject({
        ...data,
        progress: 0,
        spent: 0,
        teamIds: [],
        tasks: [],
      });
    }
    setShowFormModal(false);
    setEditingProject(null);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Projects</h1>
          <p className="text-muted-foreground">Track and manage your projects</p>
        </div>
        
        <PermissionGuard permission="projects:create">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 px-4 py-2 gradient-bg rounded-lg text-white font-medium"
          >
            <Plus className="w-4 h-4" />
            New Project
          </motion.button>
        </PermissionGuard>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <div className="flex gap-2">
          {['all', ...Object.keys(STATUS_CONFIG)].map(status => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                selectedStatus === status 
                  ? 'gradient-bg text-white' 
                  : 'bg-secondary/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              {status === 'all' ? 'All' : STATUS_CONFIG[status as ProjectStatus].label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Projects', value: projects.length, color: '#a855f7' },
          { label: 'Active', value: projects.filter(p => p.status === 'active').length, color: '#22c55e' },
          { label: 'On Hold', value: projects.filter(p => p.status === 'on-hold').length, color: '#f59e0b' },
          { label: 'Completed', value: projects.filter(p => p.status === 'completed').length, color: '#06b6d4' },
        ].map(stat => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-4"
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: stat.color }}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredProjects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project}
              onClick={() => setSelectedProject(project)}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No projects found</p>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {selectedProject && !editingProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onEdit={() => {
              setEditingProject(selectedProject);
              setShowFormModal(true);
              setSelectedProject(null);
            }}
            onDelete={() => {
              deleteProject(selectedProject.id);
              setSelectedProject(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFormModal && (
          <ProjectFormModal
            project={editingProject ?? undefined}
            onClose={() => {
              setShowFormModal(false);
              setEditingProject(null);
            }}
            onSubmit={handleFormSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
