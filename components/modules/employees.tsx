'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Building2, 
  Calendar,
  TrendingUp,
  DollarSign,
  X,
  Edit2,
  Trash2,
  MoreHorizontal,
  AlertCircle
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEmployeeStore, useAuthStore } from '@/lib/stores';
import { Employee } from '@/lib/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { format } from 'date-fns';

const employeeSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  department: z.string().min(1, 'Department is required'),
  position: z.string().min(1, 'Position is required'),
  phone: z.string().min(1, 'Phone is required'),
  salary: z.number().min(1, 'Salary is required'),
  startDate: z.string().min(1, 'Start date is required'),
  skills: z.string(),
});

type EmployeeForm = z.infer<typeof employeeSchema>;

const STATUS_CONFIG = {
  active: { label: 'Active', color: '#22c55e' },
  inactive: { label: 'Inactive', color: '#94a3b8' },
  'on-leave': { label: 'On Leave', color: '#f59e0b' },
};

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Executive'];

// Employee Card
function EmployeeCard({ 
  employee, 
  onClick 
}: { 
  employee: Employee; 
  onClick: () => void;
}) {
  const hasPermission = useAuthStore(state => state.hasPermission);
  const canViewSalary = hasPermission('employees:salary');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="glass rounded-2xl p-6 cursor-pointer hover:border-purple-500/50 transition-all group"
    >
      <div className="flex items-start gap-4">
        <img
          src={employee.avatar}
          alt={employee.name}
          className="w-16 h-16 rounded-xl border-2 border-border group-hover:border-purple-500/50 transition-colors"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground truncate">{employee.name}</h3>
            <span 
              className="px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `${STATUS_CONFIG[employee.status].color}20`,
                color: STATUS_CONFIG[employee.status].color
              }}
            >
              {STATUS_CONFIG[employee.status].label}
            </span>
          </div>
          <p className="text-sm text-purple-400">{employee.position}</p>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <Building2 className="w-3 h-3" /> {employee.department}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Performance
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${employee.performance}%` }}
                transition={{ duration: 1, delay: 0.2 }}
                className="h-full gradient-bg"
              />
            </div>
            <span className="text-sm font-medium">{employee.performance}%</span>
          </div>
        </div>
        
        {canViewSalary && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Salary
            </p>
            <p className="text-sm font-medium">${employee.salary.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="mt-4 flex flex-wrap gap-1">
        {employee.skills.slice(0, 3).map(skill => (
          <span 
            key={skill}
            className="px-2 py-0.5 bg-secondary/50 rounded text-xs text-muted-foreground"
          >
            {skill}
          </span>
        ))}
        {employee.skills.length > 3 && (
          <span className="px-2 py-0.5 bg-secondary/50 rounded text-xs text-muted-foreground">
            +{employee.skills.length - 3}
          </span>
        )}
      </div>
    </motion.div>
  );
}

// Employee Detail Modal
function EmployeeDetailModal({ 
  employee, 
  onClose,
  onEdit,
  onDelete
}: { 
  employee: Employee;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const hasPermission = useAuthStore(state => state.hasPermission);
  const employees = useEmployeeStore(state => state.employees);
  const manager = employee.reportsTo ? employees.find(e => e.id === employee.reportsTo) : null;
  const canViewSalary = hasPermission('employees:salary');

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
          <div className="flex items-start gap-4">
            <img
              src={employee.avatar}
              alt={employee.name}
              className="w-20 h-20 rounded-2xl border-2 border-purple-500/50"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-heading text-foreground">{employee.name}</h2>
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: `${STATUS_CONFIG[employee.status].color}20`,
                    color: STATUS_CONFIG[employee.status].color
                  }}
                >
                  {STATUS_CONFIG[employee.status].label}
                </span>
              </div>
              <p className="text-purple-400">{employee.position}</p>
              <p className="text-sm text-muted-foreground">{employee.department}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email
              </p>
              <p className="text-foreground">{employee.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" /> Phone
              </p>
              <p className="text-foreground">{employee.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Start Date
              </p>
              <p className="text-foreground">{format(new Date(employee.startDate), 'MMMM d, yyyy')}</p>
            </div>
            {manager && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Reports To</p>
                <div className="flex items-center gap-2">
                  <img src={manager.avatar} alt="" className="w-6 h-6 rounded-full" />
                  <p className="text-foreground">{manager.name}</p>
                </div>
              </div>
            )}
          </div>

          {/* Performance & Salary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass rounded-xl p-4">
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4" /> Performance Score
              </p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${employee.performance}%` }}
                    transition={{ duration: 1 }}
                    className="h-full gradient-bg"
                  />
                </div>
                <span className="text-2xl font-bold">{employee.performance}%</span>
              </div>
            </div>
            
            {canViewSalary && (
              <div className="glass rounded-xl p-4">
                <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4" /> Annual Salary
                </p>
                <p className="text-2xl font-bold">${employee.salary.toLocaleString()}</p>
              </div>
            )}
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map(skill => (
                <span 
                  key={skill}
                  className="px-3 py-1 bg-secondary rounded-lg text-sm text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-end gap-3">
          <PermissionGuard permission="employees:edit">
            <button 
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium transition-colors"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          </PermissionGuard>
          <PermissionGuard permission="employees:delete">
            <button 
              onClick={onDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </PermissionGuard>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Create/Edit Employee Modal
function EmployeeFormModal({ 
  employee,
  onClose,
  onSubmit
}: { 
  employee?: Employee;
  onClose: () => void;
  onSubmit: (data: EmployeeForm) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeForm>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee ? {
      name: employee.name,
      email: employee.email,
      department: employee.department,
      position: employee.position,
      phone: employee.phone,
      salary: employee.salary,
      startDate: employee.startDate,
      skills: employee.skills.join(', '),
    } : {
      salary: 50000,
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
        className="glass-strong rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold font-heading text-foreground">
            {employee ? 'Edit Employee' : 'Add Employee'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Name</label>
              <input
                {...register('name')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Full name"
              />
              {errors.name && (
                <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input
                {...register('email')}
                type="email"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="email@company.com"
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Department</label>
              <select
                {...register('department')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Position</label>
              <input
                {...register('position')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Job title"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
              <input
                {...register('phone')}
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
              <input
                {...register('startDate')}
                type="date"
                className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Annual Salary</label>
            <input
              {...register('salary', { valueAsNumber: true })}
              type="number"
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Skills (comma separated)</label>
            <input
              {...register('skills')}
              className="w-full px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="React, TypeScript, Node.js"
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
              {isSubmitting ? 'Saving...' : employee ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function EmployeesModule() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployeeStore();

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.position.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
      
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchQuery, selectedDepartment]);

  const handleFormSubmit = (data: EmployeeForm) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, {
        ...data,
        skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
    } else {
      addEmployee({
        ...data,
        userId: `user-${Date.now()}`,
        status: 'active',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
        skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
        performance: 80,
        reportsTo: null,
      });
    }
    setShowFormModal(false);
    setEditingEmployee(null);
  };

  const departments = useMemo(() => {
    const depts = new Set(employees.map(e => e.department));
    return Array.from(depts);
  }, [employees]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Employees</h1>
          <p className="text-muted-foreground">Manage your team members</p>
        </div>
        
        <PermissionGuard permission="employees:create">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 px-4 py-2 gradient-bg rounded-lg text-white font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Employee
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
            placeholder="Search employees..."
            className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className="px-4 py-2 bg-secondary/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">All Departments</option>
          {departments.map(dept => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Employees', value: employees.length, color: '#a855f7' },
          { label: 'Active', value: employees.filter(e => e.status === 'active').length, color: '#22c55e' },
          { label: 'On Leave', value: employees.filter(e => e.status === 'on-leave').length, color: '#f59e0b' },
          { label: 'Avg. Performance', value: `${Math.round(employees.reduce((a, b) => a + b.performance, 0) / employees.length)}%`, color: '#06b6d4' },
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

      {/* Employee Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredEmployees.map(employee => (
            <EmployeeCard 
              key={employee.id} 
              employee={employee}
              onClick={() => setSelectedEmployee(employee)}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredEmployees.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No employees found</p>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {selectedEmployee && !editingEmployee && (
          <EmployeeDetailModal
            employee={selectedEmployee}
            onClose={() => setSelectedEmployee(null)}
            onEdit={() => {
              setEditingEmployee(selectedEmployee);
              setShowFormModal(true);
              setSelectedEmployee(null);
            }}
            onDelete={() => {
              deleteEmployee(selectedEmployee.id);
              setSelectedEmployee(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFormModal && (
          <EmployeeFormModal
            employee={editingEmployee ?? undefined}
            onClose={() => {
              setShowFormModal(false);
              setEditingEmployee(null);
            }}
            onSubmit={handleFormSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
