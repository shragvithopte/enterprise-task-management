'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Calendar,
  Clock,
  User,
  Tag,
  AlertCircle,
  X
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTaskStore, useEmployeeStore, useProjectStore, useAuthStore } from '@/lib/stores';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { format } from 'date-fns';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  assigneeId: z.string().min(1, 'Assignee is required'),
  projectId: z.string().min(1, 'Project is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  estimatedHours: z.number().min(1, 'Estimated hours required'),
  tags: z.string(),
});

type TaskForm = z.infer<typeof taskSchema>;

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bgColor: string }> = {
  backlog: { label: 'Backlog', color: '#94a3b8', bgColor: 'rgba(148, 163, 184, 0.1)' },
  todo: { label: 'To Do', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
  'in-progress': { label: 'In Progress', color: '#06b6d4', bgColor: 'rgba(6, 182, 212, 0.1)' },
  review: { label: 'Review', color: '#a855f7', bgColor: 'rgba(168, 85, 247, 0.1)' },
  done: { label: 'Done', color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)' },
};

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: 'Low', color: '#94a3b8' },
  medium: { label: 'Medium', color: '#f59e0b' },
  high: { label: 'High', color: '#f97316' },
  urgent: { label: 'Urgent', color: '#ef4444' },
};

// Sortable Task Card
function SortableTaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const employees = useEmployeeStore(state => state.employees);
  const assignee = employees.find(e => e.id === task.assigneeId);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      onClick={onClick}
      className={`glass rounded-xl p-4 cursor-grab active:cursor-grabbing hover:border-purple-500/50 transition-all group ${
        isDragging ? 'kanban-dragging opacity-50' : ''
      }`}
    >
      {/* Priority indicator */}
      <div className="flex items-center justify-between mb-3">
        <span 
          className="px-2 py-0.5 rounded-full text-xs font-medium"
          style={{ 
            backgroundColor: `${PRIORITY_CONFIG[task.priority].color}20`,
            color: PRIORITY_CONFIG[task.priority].color
          }}
        >
          {PRIORITY_CONFIG[task.priority].label}
        </span>
        <button 
          onClick={(e) => { e.stopPropagation(); }}
          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-secondary rounded transition-all"
        >
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      
      {/* Title */}
      <h4 className="font-medium text-foreground mb-2 line-clamp-2">{task.title}</h4>
      
      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.slice(0, 3).map(tag => (
            <span 
              key={tag} 
              className="px-2 py-0.5 bg-secondary/50 rounded text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="px-2 py-0.5 bg-secondary/50 rounded text-xs text-muted-foreground">
              +{task.tags.length - 3}
            </span>
          )}
        </div>
      )}
      
      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-2">
          {assignee && (
            <img 
              src={assignee.avatar} 
              alt={assignee.name}
              className="w-6 h-6 rounded-full border border-border"
              title={assignee.name}
            />
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{task.loggedHours}/{task.estimatedHours}h</span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3" />
          <span>{format(new Date(task.dueDate), 'MMM d')}</span>
        </div>
      </div>
    </motion.div>
  );
}

// Kanban Column
function KanbanColumn({ 
  status, 
  tasks, 
  onTaskClick 
}: { 
  status: TaskStatus; 
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}) {
  const config = STATUS_CONFIG[status];
  
  return (
    <div className="flex-1 min-w-[300px] max-w-[350px]">
      {/* Column header */}
      <div 
        className="flex items-center justify-between p-3 rounded-t-xl"
        style={{ backgroundColor: config.bgColor }}
      >
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: config.color }}
          />
          <h3 className="font-semibold text-foreground">{config.label}</h3>
          <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>
      
      {/* Column content */}
      <div className="glass-strong rounded-b-xl p-3 min-h-[400px] max-h-[calc(100vh-280px)] overflow-y-auto space-y-3">
        <SortableContext
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <AnimatePresence>
            {tasks.map(task => (
              <SortableTaskCard 
                key={task.id} 
                task={task} 
                onClick={() => onTaskClick(task)}
              />
            ))}
          </AnimatePresence>
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <p className="text-sm">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Task Detail Modal
function TaskDetailModal({ 
  task, 
  onClose, 
  onUpdate, 
  onDelete 
}: { 
  task: Task;
  onClose: () => void;
  onUpdate: (updates: Partial<Task>) => void;
  onDelete: () => void;
}) {
  const employees = useEmployeeStore(state => state.employees);
  const projects = useProjectStore(state => state.projects);
  const assignee = employees.find(e => e.id === task.assigneeId);
  const project = projects.find(p => p.id === task.projectId);
  const hasPermission = useAuthStore(state => state.hasPermission);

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
        className="glass-strong rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: `${PRIORITY_CONFIG[task.priority].color}20`,
                    color: PRIORITY_CONFIG[task.priority].color
                  }}
                >
                  {PRIORITY_CONFIG[task.priority].label}
                </span>
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: STATUS_CONFIG[task.status].bgColor,
                    color: STATUS_CONFIG[task.status].color
                  }}
                >
                  {STATUS_CONFIG[task.status].label}
                </span>
              </div>
              <h2 className="text-xl font-bold font-heading text-foreground">{task.title}</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
            <p className="text-foreground">{task.description}</p>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <User className="w-4 h-4" /> Assignee
              </h3>
              {assignee && (
                <div className="flex items-center gap-2">
                  <img src={assignee.avatar} alt="" className="w-6 h-6 rounded-full" />
                  <span className="text-foreground">{assignee.name}</span>
                </div>
              )}
            </div>
            
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Due Date
              </h3>
              <p className="text-foreground">{format(new Date(task.dueDate), 'MMMM d, yyyy')}</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" /> Time Tracking
              </h3>
              <p className="text-foreground">{task.loggedHours} / {task.estimatedHours} hours</p>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full gradient-bg"
                  style={{ width: `${Math.min(100, (task.loggedHours / task.estimatedHours) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-medium text-muted-foreground">Project</h3>
              <p className="text-foreground">{project?.name}</p>
            </div>
          </div>

          {/* Tags */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4" /> Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {task.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-secondary rounded-full text-sm text-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Status change buttons */}
          <PermissionGuard permission="tasks:edit">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Move to</h3>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(STATUS_CONFIG) as TaskStatus[]).map(status => (
                  <button
                    key={status}
                    onClick={() => onUpdate({ status })}
                    disabled={task.status === status}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      task.status === status 
                        ? 'opacity-50 cursor-not-allowed' 
                        : 'hover:opacity-80'
                    }`}
                    style={{ 
                      backgroundColor: STATUS_CONFIG[status].bgColor,
                      color: STATUS_CONFIG[status].color
                    }}
                  >
                    {STATUS_CONFIG[status].label}
                  </button>
                ))}
              </div>
            </div>
          </PermissionGuard>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Created {format(new Date(task.createdAt), 'MMM d, yyyy')} · 
            Updated {format(new Date(task.updatedAt), 'MMM d, yyyy')}
          </p>
          <PermissionGuard permission="tasks:delete">
            <button 
              onClick={onDelete}
              className="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-medium"
            >
              Delete Task
            </button>
          </PermissionGuard>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Create Task Modal
function CreateTaskModal({ onClose }: { onClose: () => void }) {
  const addTask = useTaskStore(state => state.addTask);
  const employees = useEmployeeStore(state => state.employees);
  const projects = useProjectStore(state => state.projects);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskForm>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      priority: 'medium',
      estimatedHours: 8,
      tags: '',
    },
  });

  const onSubmit = async (data: TaskForm) => {
    addTask({
      title: data.title,
      description: data.description,
      status: 'backlog',
      priority: data.priority,
      assigneeId: data.assigneeId,
      projectId: data.projectId,
      dueDate: data.dueDate,
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      estimatedHours: data.estimatedHours,
      loggedHours: 0,
    });
    onClose();
  };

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
          <h2 className="text-xl font-bold font-heading text-foreground">Create Task</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Title</label>
            <input
              {...register('title')}
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Task title"
            />
            {errors.title && (
              <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="Task description"
            />
            {errors.description && (
              <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Priority & Project */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Priority</label>
              <select
                {...register('priority')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Project</label>
              <select
                {...register('projectId')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Assignee & Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Assignee</label>
              <select
                {...register('assigneeId')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select assignee</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Due Date</label>
              <input
                {...register('dueDate')}
                type="date"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Estimated Hours & Tags */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Estimated Hours</label>
              <input
                {...register('estimatedHours', { valueAsNumber: true })}
                type="number"
                min="1"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Tags (comma separated)</label>
              <input
                {...register('tags')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="design, frontend"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 gradient-bg rounded-lg text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function TasksModule() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const { tasks, moveTask, updateTask, deleteTask } = useTaskStore();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredTasks = useMemo(() => {
    if (!searchQuery) return tasks;
    const query = searchQuery.toLowerCase();
    return tasks.filter(task => 
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }, [tasks, searchQuery]);

  const tasksByStatus = useMemo(() => {
    const statuses: TaskStatus[] = ['backlog', 'todo', 'in-progress', 'review', 'done'];
    return statuses.reduce((acc, status) => {
      acc[status] = filteredTasks.filter(t => t.status === status);
      return acc;
    }, {} as Record<TaskStatus, Task[]>);
  }, [filteredTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    
    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Find which column the task was dropped into
    const statuses: TaskStatus[] = ['backlog', 'todo', 'in-progress', 'review', 'done'];
    for (const status of statuses) {
      const tasksInColumn = tasksByStatus[status];
      if (tasksInColumn.some(t => t.id === over.id) || over.id === status) {
        if (activeTask.status !== status) {
          moveTask(activeTask.id, status);
        }
        break;
      }
    }
  };

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Manage and track your team&apos;s tasks</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="pl-10 pr-4 py-2 bg-secondary/50 border border-border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          {/* Create button */}
          <PermissionGuard permission="tasks:create">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 gradient-bg rounded-lg text-white font-medium"
            >
              <Plus className="w-4 h-4" />
              New Task
            </motion.button>
          </PermissionGuard>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 pb-4 min-w-max">
            {(Object.keys(STATUS_CONFIG) as TaskStatus[]).map(status => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={tasksByStatus[status]}
                onTaskClick={setSelectedTask}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask && (
              <div className="glass rounded-xl p-4 w-[300px] kanban-dragging">
                <h4 className="font-medium text-foreground">{activeTask.title}</h4>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedTask && (
          <TaskDetailModal
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onUpdate={(updates) => {
              updateTask(selectedTask.id, updates);
              setSelectedTask(prev => prev ? { ...prev, ...updates } : null);
            }}
            onDelete={() => {
              deleteTask(selectedTask.id);
              setSelectedTask(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateModal && (
          <CreateTaskModal onClose={() => setShowCreateModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
