import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Loader2,
  CalendarDays
} from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
}

interface LeaveRequest {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  employee: Employee;
  createdAt: string;
}

export const Leaves: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Apply leave modal/form state (Staff only)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'Sick Leave',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/leaves');
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to load leave requests', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setFormError('Start date cannot be after end date.');
      setSubmitting(false);
      return;
    }

    try {
      await api.post('/leaves/apply', formData);
      setIsModalOpen(false);
      setFormData({
        leaveType: 'Sick Leave',
        startDate: '',
        endDate: '',
        reason: '',
      });
      fetchRequests();
    } catch (error: any) {
      setFormError(error.response?.data?.message || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: 'APPROVED' | 'REJECTED') => {
    setProcessingId(`${id}-${newStatus}`);
    try {
      await api.put(`/leaves/${id}/status`, { status: newStatus });
      fetchRequests();
    } catch (error) {
      console.error('Failed to update leave status', error);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: 'PENDING' | 'APPROVED' | 'REJECTED') => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center space-x-1 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full">
            <CheckCircle size={12} />
            <span>Approved</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center space-x-1 text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full">
            <XCircle size={12} />
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full">
            <Clock size={12} />
            <span>Pending</span>
          </span>
        );
    }
  };

  const getDurationDays = (start: string, end: string) => {
    const diffTime = Math.abs(new Date(end).getTime() - new Date(start).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive
    return `${diffDays} Day${diffDays > 1 ? 's' : ''}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">Leave Requests Board</h2>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role === 'ADMIN'
              ? 'Review and manage leave applications submitted by employee staff.'
              : 'Submit time-off requests and track approval pipelines status.'}
          </p>
        </div>
        {user?.role === 'STAFF' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-brand-600/10 hover:shadow-brand-500/25 transition-all text-sm glow-hover shrink-0"
          >
            <Plus size={18} />
            <span>Request Time Off</span>
          </button>
        )}
      </div>

      {/* Requests History List */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 size={36} className="animate-spin text-brand-500" />
            <p className="text-slate-400 text-sm">Loading leave applications...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-20">
            <FileSpreadsheet size={40} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400 text-lg font-semibold">No Leave Requests Found</p>
            <p className="text-slate-500 text-sm mt-1">
              {user?.role === 'ADMIN' ? 'Employee leave folders are empty.' : 'You have not applied for leave yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-dark-900/40 text-slate-400 text-xs uppercase font-bold tracking-wider">
                  {user?.role === 'ADMIN' && <th className="py-4 px-6">Employee</th>}
                  <th className="py-4 px-6">Leave Type</th>
                  <th className="py-4 px-6">Duration (Dates)</th>
                  <th className="py-4 px-6">Reason</th>
                  <th className="py-4 px-6">Applied On</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  {user?.role === 'ADMIN' && <th className="py-4 px-6 text-right">Approve / Reject Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-white/[0.01] transition-colors">
                    {user?.role === 'ADMIN' && (
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div>
                          <p className="font-bold text-white">{req.employee.name}</p>
                          <p className="text-xs text-slate-400 font-mono">{req.employee.employeeId} • {req.employee.designation}</p>
                        </div>
                      </td>
                    )}
                    <td className="py-4 px-6 whitespace-nowrap font-semibold text-slate-200">
                      {req.leaveType}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div>
                        <p className="font-semibold text-white">
                          {new Date(req.startDate).toLocaleDateString()} – {new Date(req.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-slate-400 flex items-center space-x-1 mt-0.5">
                          <CalendarDays size={12} className="text-indigo-400" />
                          <span>{getDurationDays(req.startDate, req.endDate)}</span>
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-300 max-w-xs truncate" title={req.reason}>
                      {req.reason}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-slate-400">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-center">
                      {getStatusBadge(req.status)}
                    </td>
                    {user?.role === 'ADMIN' && (
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        {req.status === 'PENDING' ? (
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleUpdateStatus(req.id, 'APPROVED')}
                              disabled={processingId !== null}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg transition-all flex items-center space-x-1"
                            >
                              {processingId === `${req.id}-APPROVED` && <Loader2 size={12} className="animate-spin" />}
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(req.id, 'REJECTED')}
                              disabled={processingId !== null}
                              className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg transition-all flex items-center space-x-1"
                            >
                              {processingId === `${req.id}-REJECTED` && <Loader2 size={12} className="animate-spin" />}
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Action Complete</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Leave Request Modal (Staff only) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-2">Request Time Off</h3>
            <p className="text-xs text-slate-400 mb-6">
              Fill in your leave specifications. Your manager will receive a notification to review.
            </p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
                {formError}
              </div>
            )}

            <form onSubmit={handleApplyLeave} className="space-y-5">
              {/* Leave Type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Leave Category
                </label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                  className="w-full glass-input bg-dark-900"
                  required
                >
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Maternity/Paternity Leave">Maternity/Paternity Leave</option>
                  <option value="Unpaid Leave">Unpaid Leave</option>
                </select>
              </div>

              {/* Start Date */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Start Date
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full glass-input"
                  required
                />
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  End Date
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full glass-input"
                  required
                />
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Reason for Time Off
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full glass-input h-24 resize-none"
                  placeholder="Detail your request reason..."
                  required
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
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
