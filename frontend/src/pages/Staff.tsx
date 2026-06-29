import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Filter,
  CheckCircle,
  XCircle,
  Loader2,
  UserPlus
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
}

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  phone: string | null;
  designation: string;
  joinDate: string;
  salary: number;
  status: string;
  profilePhoto: string | null;
  department: Department;
  user: {
    email: string;
  };
}

export const Staff: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
    email: '',
    password: '',
    phone: '',
    departmentId: '',
    designation: '',
    joinDate: '',
    salary: '',
    status: 'ACTIVE',
    profilePhoto: '',
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    try {
      let url = '/employees?';
      if (search) url += `search=${search}&`;
      if (selectedDept) url += `departmentId=${selectedDept}&`;
      if (selectedStatus) url += `status=${selectedStatus}&`;

      const response = await api.get(url);
      setEmployees(response.data);
    } catch (error) {
      console.error('Failed to load employees', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Failed to load departments', error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, selectedDept, selectedStatus]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditEmployeeId(null);
    setFormData({
      employeeId: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
      name: '',
      email: '',
      password: '',
      phone: '',
      departmentId: departments[0]?.id || '',
      designation: '',
      joinDate: new Date().toISOString().split('T')[0],
      salary: '',
      status: 'ACTIVE',
      profilePhoto: '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setIsEditMode(true);
    setEditEmployeeId(emp.id);
    setFormData({
      employeeId: emp.employeeId,
      name: emp.name,
      email: emp.user.email,
      password: '', // Leave blank for edit
      phone: emp.phone || '',
      departmentId: emp.department.id,
      designation: emp.designation,
      joinDate: emp.joinDate.split('T')[0],
      salary: String(emp.salary),
      status: emp.status,
      profilePhoto: emp.profilePhoto || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (isEditMode && editEmployeeId) {
        await api.put(`/employees/${editEmployeeId}`, {
          ...formData,
          salary: parseFloat(formData.salary),
        });
      } else {
        await api.post('/employees', {
          ...formData,
          salary: parseFloat(formData.salary),
        });
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (error: any) {
      setFormError(error.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this employee? This will delete their login credentials and all records.')) {
      try {
        await api.delete(`/employees/${id}`);
        fetchEmployees();
      } catch (error) {
        console.error('Failed to delete employee', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">Staff Directories</h2>
          <p className="text-xs text-slate-400 mt-1">Manage and track your employee profiles, credentials, and settings.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-brand-600/10 hover:shadow-brand-500/25 transition-all text-sm glow-hover shrink-0"
        >
          <Plus size={18} />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, email..."
            className="w-full pl-10 pr-4 py-2.5 bg-dark-900/50 border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-brand-500 text-sm"
          />
        </div>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap gap-4 w-full md:w-auto items-center justify-end">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Filter size={16} className="text-slate-400" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-dark-900/50 border border-white/10 rounded-lg text-slate-300 py-2 px-3 focus:outline-none focus:border-brand-500 text-sm w-full sm:w-48"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-dark-900/50 border border-white/10 rounded-lg text-slate-300 py-2 px-3 focus:outline-none focus:border-brand-500 text-sm w-full sm:w-36"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 size={36} className="animate-spin text-brand-500" />
            <p className="text-slate-400 text-sm">Fetching employee data...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-20">
            <UserPlus size={40} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400 text-lg font-semibold">No Employees Found</p>
            <p className="text-slate-500 text-sm mt-1">Try clearing filters or add a new staff member.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-dark-900/40 text-slate-400 text-xs uppercase font-bold tracking-wider">
                  <th className="py-4 px-6">ID & Photo</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Designation</th>
                  <th className="py-4 px-6">Salary</th>
                  <th className="py-4 px-6">Join Date</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <img
                          src={emp.profilePhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt={emp.name}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                        <span className="font-mono text-xs font-semibold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                          {emp.employeeId}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div>
                        <p className="font-bold text-white">{emp.name}</p>
                        <p className="text-xs text-slate-400">{emp.user.email}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-slate-300">{emp.department.name}</td>
                    <td className="py-4 px-6 whitespace-nowrap text-slate-300">{emp.designation}</td>
                    <td className="py-4 px-6 whitespace-nowrap font-semibold text-slate-300">
                      ₹{emp.salary.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-slate-400">
                      {new Date(emp.joinDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center space-x-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                        emp.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {emp.status === 'ACTIVE' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        <span>{emp.status === 'ACTIVE' ? 'Active' : 'Inactive'}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-right text-slate-400">
                      <div className="flex items-center justify-end space-x-3">
                        <button
                          onClick={() => handleOpenEditModal(emp)}
                          className="p-1.5 hover:bg-white/5 rounded-lg hover:text-brand-400 transition-all"
                          title="Edit Profile"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="p-1.5 hover:bg-white/5 rounded-lg hover:text-red-400 transition-all"
                          title="Delete Employee"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-2">
              {isEditMode ? 'Modify Employee Record' : 'Onboard New Employee'}
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              {isEditMode ? 'Update profiles details and save changes.' : 'Create login credentials and employee file in a single step.'}
            </p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Employee ID */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full glass-input"
                    placeholder="EMP-001"
                    required
                    disabled={isEditMode}
                  />
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full glass-input"
                    placeholder="John Doe"
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full glass-input"
                    placeholder="john@company.com"
                    required
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Password {isEditMode && '(Leave empty to keep current)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full glass-input"
                    placeholder={isEditMode ? '••••••••' : 'Staff@123'}
                    required={!isEditMode}
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full glass-input"
                    placeholder="+91 9876543210"
                  />
                </div>

                {/* Department */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Department
                  </label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full glass-input bg-dark-900"
                    required
                  >
                    <option value="" disabled>Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Designation */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full glass-input"
                    placeholder="Software Engineer"
                    required
                  />
                </div>

                {/* Base Salary */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Base Salary (INR)
                  </label>
                  <input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full glass-input"
                    placeholder="65000"
                    required
                  />
                </div>

                {/* Join Date */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Join Date
                  </label>
                  <input
                    type="date"
                    value={formData.joinDate}
                    onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                    className="w-full glass-input"
                    required
                  />
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Employee Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full glass-input bg-dark-900"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                {/* Profile Photo */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Profile Photo URL
                  </label>
                  <input
                    type="url"
                    value={formData.profilePhoto}
                    onChange={(e) => setFormData({ ...formData, profilePhoto: e.target.value })}
                    className="w-full glass-input"
                    placeholder="https://images.unsplash.com/... or leave blank"
                  />
                </div>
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
                  <span>{isEditMode ? 'Save Changes' : 'Onboard Employee'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
