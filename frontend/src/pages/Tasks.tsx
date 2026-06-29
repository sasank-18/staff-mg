import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  CheckSquare,
  Plus,
  Loader2,
  Calendar,
  AlertCircle,
  Clock,
  User,
  Trash2
} from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate: string;
  employee: Employee;
  createdAt: string;
}

export const Tasks: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form state (Admin only)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
    employeeId: '',
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to load tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    if (user?.role === 'ADMIN') {
      try {
        const response = await api.get('/employees?status=ACTIVE');
        setEmployees(response.data);
      } catch (error) {
        console.error('Failed to load active employee list', error);
      }
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
  }, [user]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await api.post('/tasks', formData);
      setIsModalOpen(false);
      setFormData({
        title: '',
        description: '',
        priority: 'MEDIUM',
        dueDate: '',
        employeeId: employees[0]?.id || '',
      });
      fetchTasks();
    } catch (error: any) {
      setFormError(error.response?.data?.message || 'Failed to assign task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (taskId: string, newStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    setUpdatingId(taskId);
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error('Failed to update task status', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        fetchTasks();
      } catch (error) {
        console.error('Failed to delete task', error);
      }
    }
  };

  const getPriorityBadge = (prio: 'LOW' | 'MEDIUM' | 'HIGH') => {
    switch (prio) {
      case 'HIGH':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default:
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
    }
  };


  // Group tasks by status for a clear Kanban Board layout
  const pendingTasks = tasks.filter((t) => t.status === 'PENDING');
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED');

  const renderTaskCard = (task: Task) => (
    <div
      key={task.id}
      className="glass-panel p-5 rounded-xl border border-white/5 hover:border-white/10 hover:shadow-lg transition-all space-y-4"
    >
      <div className="flex justify-between items-start">
        <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${getPriorityBadge(task.priority)}`}>
          {task.priority} Priority
        </span>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => handleDeleteTask(task.id)}
            className="text-slate-500 hover:text-red-400 transition-colors"
            title="Delete Task"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div>
        <h4 className="font-bold text-white leading-tight">{task.title}</h4>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2" title={task.description || ''}>
          {task.description || 'No description provided.'}
        </p>
      </div>

      <div className="pt-3 border-t border-white/5 space-y-2 text-xs">
        <p className="text-slate-400 flex items-center space-x-1.5">
          <Calendar size={12} className="text-indigo-400" />
          <span>Due: <strong>{new Date(task.dueDate).toLocaleDateString()}</strong></span>
        </p>

        {user?.role === 'ADMIN' ? (
          <p className="text-slate-400 flex items-center space-x-1.5">
            <User size={12} className="text-brand-400" />
            <span>Assignee: <strong>{task.employee.name}</strong></span>
          </p>
        ) : (
          <div className="flex items-center justify-between pt-1">
            <span className="text-slate-500">Update Status:</span>
            <select
              value={task.status}
              disabled={updatingId === task.id}
              onChange={(e) => handleUpdateStatus(task.id, e.target.value as any)}
              className="bg-dark-900 border border-white/10 text-slate-300 py-1 px-2 rounded focus:outline-none focus:border-brand-500 text-[11px] font-semibold"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">Workload Tasks Board</h2>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role === 'ADMIN'
              ? 'Assign projects objectives, prioritize duties, and track statuses.'
              : 'View projects tasks assigned to you and update their current status.'}
          </p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => {
              setFormData({ ...formData, employeeId: employees[0]?.id || '' });
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-brand-600/10 hover:shadow-brand-500/25 transition-all text-sm glow-hover shrink-0"
          >
            <Plus size={18} />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 size={36} className="animate-spin text-brand-500" />
          <p className="text-slate-400 text-sm">Loading task boards...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-white/5 text-center py-20">
          <CheckSquare size={40} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg font-semibold">No Tasks Assigned</p>
          <p className="text-slate-500 text-sm mt-1">
            {user?.role === 'ADMIN' ? 'Start assigning assignments to your staff.' : 'You have no assigned tasks.'}
          </p>
        </div>
      ) : (
        /* Kanban Columns Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* COLUMN 1: PENDING */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="font-bold text-slate-300 text-sm flex items-center space-x-2">
                <Clock size={16} className="text-slate-500" />
                <span>To Do</span>
              </h3>
              <span className="font-mono text-xs font-bold text-slate-400 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
                {pendingTasks.length}
              </span>
            </div>
            <div className="space-y-4">
              {pendingTasks.map(renderTaskCard)}
              {pendingTasks.length === 0 && (
                <div className="text-center py-8 text-slate-600 text-xs border border-dashed border-white/5 rounded-xl">
                  No tasks to do.
                </div>
              )}
            </div>
          </div>

          {/* COLUMN 2: IN PROGRESS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="font-bold text-white text-sm flex items-center space-x-2">
                <AlertCircle size={16} className="text-brand-400" />
                <span>In Progress</span>
              </h3>
              <span className="font-mono text-xs font-bold text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-full border border-brand-500/20">
                {inProgressTasks.length}
              </span>
            </div>
            <div className="space-y-4">
              {inProgressTasks.map(renderTaskCard)}
              {inProgressTasks.length === 0 && (
                <div className="text-center py-8 text-slate-600 text-xs border border-dashed border-white/5 rounded-xl">
                  No tasks in progress.
                </div>
              )}
            </div>
          </div>

          {/* COLUMN 3: COMPLETED */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="font-bold text-slate-300 text-sm flex items-center space-x-2">
                <CheckSquare size={16} className="text-emerald-500" />
                <span>Completed</span>
              </h3>
              <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                {completedTasks.length}
              </span>
            </div>
            <div className="space-y-4">
              {completedTasks.map(renderTaskCard)}
              {completedTasks.length === 0 && (
                <div className="text-center py-8 text-slate-600 text-xs border border-dashed border-white/5 rounded-xl">
                  No tasks completed.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-2">Create & Assign Task</h3>
            <p className="text-xs text-slate-400 mb-6">
              Create a detailed project objective and assign it to an active employee.
            </p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-5">
              {/* Title */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Task Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full glass-input"
                  placeholder="e.g. Optimize SQL index tables"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Description Details
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full glass-input h-24 resize-none"
                  placeholder="Specify task instructions, targets, and scope..."
                />
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Priority level
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full glass-input bg-dark-900"
                  required
                >
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                </select>
              </div>

              {/* Due Date */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full glass-input"
                  required
                />
              </div>

              {/* Assignee */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Assigned Employee
                </label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full glass-input bg-dark-900"
                  required
                >
                  <option value="" disabled>Select Staff</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold rounded-lg text-sm transition-all flex items-center space-x-2"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  <span>Assign Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
