import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { RazorpayModal } from '../components/RazorpayModal';
import {
  CreditCard,
  Plus,
  Loader2,
  DollarSign,
  Edit2,
  CheckCircle,
  XCircle,
  FileText
} from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
  user: { email: string };
  phone: string | null;
}

interface Payment {
  id: string;
  transactionId: string;
  paymentDate: string;
}

interface PayrollRecord {
  id: string;
  month: number;
  year: number;
  basic: number;
  bonus: number;
  deduction: number;
  netSalary: number;
  status: 'PAID' | 'UNPAID';
  employee: Employee;
  payments: Payment[];
}

export const Payroll: React.FC = () => {
  const { user } = useAuth();
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Generate payroll states (Admin only)
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());
  const [generating, setGenerating] = useState(false);

  // Edit bonus/deduction state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<PayrollRecord | null>(null);
  const [editFormData, setEditFormData] = useState({ bonus: '', deduction: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Razorpay simulation state
  const [activePaymentPayroll, setActivePaymentPayroll] = useState<PayrollRecord | null>(null);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);

  const fetchPayrolls = async () => {
    try {
      const response = await api.get('/payroll');
      setPayrolls(response.data);
    } catch (error) {
      console.error('Failed to load payroll reports', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrolls();
  }, [user]);

  const handleGeneratePayroll = async () => {
    setGenerating(true);
    try {
      const response = await api.post('/payroll/generate', {
        month: genMonth,
        year: genYear,
      });
      alert(response.data.message || 'Payroll generation successfully finished!');
      fetchPayrolls();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to generate payroll.');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenEditModal = (record: PayrollRecord) => {
    setEditingPayroll(record);
    setEditFormData({
      bonus: String(record.bonus),
      deduction: String(record.deduction),
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayroll) return;
    setEditSubmitting(true);

    try {
      await api.put(`/payroll/${editingPayroll.id}`, {
        bonus: parseFloat(editFormData.bonus) || 0,
        deduction: parseFloat(editFormData.deduction) || 0,
      });
      setIsEditModalOpen(false);
      fetchPayrolls();
    } catch (error) {
      console.error('Failed to update payroll', error);
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleInitiatePayment = (record: PayrollRecord) => {
    setActivePaymentPayroll(record);
    setIsRazorpayOpen(true);
  };

  const handlePaymentSuccess = async (txId: string) => {
    if (!activePaymentPayroll) return;
    try {
      await api.post('/payroll/pay/callback', {
        payrollId: activePaymentPayroll.id,
        transactionId: txId,
      });
      setIsRazorpayOpen(false);
      setActivePaymentPayroll(null);
      fetchPayrolls();
    } catch (error) {
      console.error('Failed to synchronize payment completion', error);
      alert('Simulated payment succeeded, but failed to log in DB.');
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white">Payroll & Financial Sheets</h2>
        <p className="text-xs text-slate-400 mt-1">
          {user?.role === 'ADMIN'
            ? 'Generate employee compensations, adjust bonus metrics, and issue simulated Razorpay bank transfers.'
            : 'Track, view, and print your monthly pay slip summaries.'}
        </p>
      </div>

      {user?.role === 'ADMIN' && (
        /* Admin Generation Form Row */
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col space-y-1">
            <h3 className="font-bold text-white text-sm">Generate Bulk Payroll</h3>
            <p className="text-xs text-slate-400">Initialize unpaid records for all active employees for a target month.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <select
              value={genMonth}
              onChange={(e) => setGenMonth(parseInt(e.target.value))}
              className="bg-dark-900/50 border border-white/10 rounded-lg text-slate-350 py-2 px-3 focus:outline-none focus:border-brand-500 text-sm flex-1 sm:flex-none"
            >
              {monthNames.map((name, i) => (
                <option key={i + 1} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={genYear}
              onChange={(e) => setGenYear(parseInt(e.target.value))}
              className="bg-dark-900/50 border border-white/10 rounded-lg text-slate-350 py-2 px-3 focus:outline-none focus:border-brand-500 text-sm flex-1 sm:flex-none"
            >
              {[genYear - 1, genYear, genYear + 1].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <button
              onClick={handleGeneratePayroll}
              disabled={generating}
              className="bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg shadow-lg hover:shadow-brand-500/10 text-sm flex items-center space-x-1.5 transition-all w-full sm:w-auto justify-center glow-hover"
            >
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              <span>Generate Sheet</span>
            </button>
          </div>
        </div>
      )}

      {/* Payroll Table */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 size={36} className="animate-spin text-brand-500" />
            <p className="text-slate-400 text-sm">Loading payroll logs...</p>
          </div>
        ) : payrolls.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <DollarSign size={40} className="mx-auto mb-4 text-slate-700" />
            <p className="text-slate-400 font-semibold text-lg">No Payroll Sheets Found</p>
            <p className="text-slate-500 text-sm mt-1">Generate a payroll sheet to begin paying staff salaries.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-dark-900/40 text-slate-400 text-xs uppercase font-bold tracking-wider">
                  <th className="py-4 px-6">Salary Term</th>
                  {user?.role === 'ADMIN' && <th className="py-4 px-6">Employee</th>}
                  <th className="py-4 px-6">Basic (Base)</th>
                  <th className="py-4 px-6">Bonus</th>
                  <th className="py-4 px-6">Deductions</th>
                  <th className="py-4 px-6">Net Salary</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {payrolls.map((rec) => (
                  <tr key={rec.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 px-6 whitespace-nowrap font-bold text-white">
                      {monthNames[rec.month - 1]} {rec.year}
                    </td>
                    {user?.role === 'ADMIN' && (
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div>
                          <p className="font-bold text-white">{rec.employee.name}</p>
                          <p className="text-xs text-slate-400 font-mono">{rec.employee.employeeId} • {rec.employee.designation}</p>
                        </div>
                      </td>
                    )}
                    <td className="py-4 px-6 whitespace-nowrap text-slate-300">
                      ₹{rec.basic.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-emerald-450">
                      +₹{rec.bonus.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-red-400">
                      -₹{rec.deduction.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap font-extrabold text-white">
                      ₹{rec.netSalary.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center space-x-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                        rec.status === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {rec.status === 'PAID' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        <span>{rec.status}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-right">
                      {user?.role === 'ADMIN' ? (
                        rec.status === 'UNPAID' ? (
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleOpenEditModal(rec)}
                              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white rounded-lg transition-all"
                              title="Modify Compensation"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleInitiatePayment(rec)}
                              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-lg hover:shadow-blue-500/10 transition-all flex items-center space-x-1"
                            >
                              <CreditCard size={12} />
                              <span>Pay Salary</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-xs font-mono">
                            TxId: {rec.payments[0]?.transactionId.substring(0, 10)}...
                          </span>
                        )
                      ) : (
                        /* Staff Action: Pay slips */
                        rec.status === 'PAID' ? (
                          <button
                            onClick={() => {
                              alert(`Receipt: ${rec.payments[0]?.transactionId}\nPaid Date: ${new Date(rec.payments[0]?.paymentDate).toLocaleDateString()}`);
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs py-1.5 px-3 rounded-lg transition-all flex items-center space-x-1.5"
                          >
                            <FileText size={12} />
                            <span>Slip Info</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 text-xs italic">Awaiting Payout</span>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Payroll Modal (Admin only) */}
      {isEditModalOpen && editingPayroll && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-sm rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8 animate-fade-in">
            <h3 className="text-lg font-bold text-white mb-1">Adjust Compensation</h3>
            <p className="text-xs text-slate-400 mb-6">
              Modify custom bonus calculations or deductions for <strong>{editingPayroll.employee.name}</strong>.
            </p>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Basic Salary (Base)
                </label>
                <input
                  type="text"
                  disabled
                  value={`₹${editingPayroll.basic.toLocaleString()}`}
                  className="w-full glass-input bg-dark-900/60 opacity-60 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Bonus Amount (INR)
                </label>
                <input
                  type="number"
                  value={editFormData.bonus}
                  onChange={(e) => setEditFormData({ ...editFormData, bonus: e.target.value })}
                  className="w-full glass-input"
                  placeholder="0.0"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Deductions Amount (INR)
                </label>
                <input
                  type="number"
                  value={editFormData.deduction}
                  onChange={(e) => setEditFormData({ ...editFormData, deduction: e.target.value })}
                  className="w-full glass-input"
                  placeholder="0.0"
                  required
                />
              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg text-xs transition-all flex items-center space-x-1.5"
                >
                  {editSubmitting && <Loader2 size={12} className="animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Razorpay Simulated Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => {
          setIsRazorpayOpen(false);
          setActivePaymentPayroll(null);
        }}
        payrollData={activePaymentPayroll ? {
          id: activePaymentPayroll.id,
          employeeName: activePaymentPayroll.employee.name,
          employeeEmail: activePaymentPayroll.employee.user.email,
          employeePhone: activePaymentPayroll.employee.phone,
          amount: activePaymentPayroll.netSalary,
          month: activePaymentPayroll.month,
          year: activePaymentPayroll.year
        } : null}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
