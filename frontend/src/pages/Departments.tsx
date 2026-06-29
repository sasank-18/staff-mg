import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Layers
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
  description: string | null;
  _count: {
    employees: number;
  };
}

export const Departments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editDeptId, setEditDeptId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Failed to load departments', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditDeptId(null);
    setFormData({ name: '', code: '', description: '' });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept: Department) => {
    setIsEditMode(true);
    setEditDeptId(dept.id);
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (isEditMode && editDeptId) {
        await api.put(`/departments/${editDeptId}`, formData);
      } else {
        await api.post('/departments', formData);
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (error: any) {
      setFormError(error.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDept = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await api.delete(`/departments/${id}`);
        fetchDepartments();
      } catch (error: any) {
        alert(error.response?.data?.message || 'Failed to delete department.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">Departments Directory</h2>
          <p className="text-xs text-slate-400 mt-1">Configure and manage corporate departments structure and teams.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-brand-600/10 hover:shadow-brand-500/25 transition-all text-sm glow-hover shrink-0"
        >
          <Plus size={18} />
          <span>New Department</span>
        </button>
      </div>

      {/* Cards Deck */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 size={36} className="animate-spin text-brand-500" />
          <p className="text-slate-400 text-sm">Fetching departments details...</p>
        </div>
      ) : departments.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-white/5 text-center py-20">
          <Layers size={40} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg font-semibold">No Departments Registered</p>
          <p className="text-slate-500 text-sm mt-1">Get started by creating your first organizational division.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 hover:translate-y-[-2px] transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-brand-600/10 text-brand-400 rounded-xl border border-brand-500/10">
                    <Building2 size={22} />
                  </div>
                  <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20 uppercase">
                    {dept.code}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mt-4">{dept.name}</h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 h-8">
                  {dept.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-2xl font-black text-white">{dept._count.employees}</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                    Staff Assigned
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-slate-400">
                  <button
                    onClick={() => handleOpenEditModal(dept)}
                    className="p-1.5 hover:bg-white/5 rounded-lg hover:text-brand-400 transition-all"
                    title="Edit Department"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteDept(dept.id)}
                    className="p-1.5 hover:bg-white/5 rounded-lg hover:text-red-400 transition-all"
                    title="Delete Department"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-2">
              {isEditMode ? 'Modify Department' : 'Create New Department'}
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Establish core organization units to filter staff, workloads, and payrolls.
            </p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5">
              {/* Department Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Department Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full glass-input"
                  placeholder="e.g. Sales Development"
                  required
                />
              </div>

              {/* Department Code */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Code / Short Name
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full glass-input"
                  placeholder="e.g. SD"
                  required
                  disabled={isEditMode}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full glass-input h-24 resize-none"
                  placeholder="Summarize department tasks, responsibilities, and structure..."
                />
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
                  <span>{isEditMode ? 'Update' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
