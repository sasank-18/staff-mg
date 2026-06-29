import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Loader2,
  Clock,
  Search
} from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY';
  employee: Employee;
  createdAt: string;
}

export const Attendance: React.FC = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch all active employees
      const empRes = await api.get('/employees?status=ACTIVE');
      setEmployees(empRes.data);

      // 2. Fetch attendance for selected date
      const attRes = await api.get(`/attendance?date=${selectedDate}`);
      setAttendanceRecords(attRes.data);
    } catch (error) {
      console.error('Failed to load attendance info', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStaffData = async () => {
    setLoading(true);
    try {
      const attRes = await api.get('/attendance');
      setAttendanceRecords(attRes.data);
    } catch (error) {
      console.error('Failed to load staff attendance logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAdminData();
    } else {
      loadStaffData();
    }
  }, [user, selectedDate]);

  const handleMarkStatus = async (empId: string, status: 'PRESENT' | 'ABSENT' | 'HALF_DAY') => {
    setMarkingId(`${empId}-${status}`);
    try {
      await api.post('/attendance/mark', {
        employeeId: empId,
        date: selectedDate,
        status,
      });
      // Refresh admin attendance data
      const attRes = await api.get(`/attendance?date=${selectedDate}`);
      setAttendanceRecords(attRes.data);
    } catch (error) {
      console.error('Failed to update attendance status', error);
    } finally {
      setMarkingId(null);
    }
  };

  // Helper to find marked record for an employee
  const getEmployeeStatus = (empId: string) => {
    const record = attendanceRecords.find((r) => r.employee.id === empId);
    return record ? record.status : null;
  };

  // Filter employees for search
  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white">Daily Attendance Portal</h2>
        <p className="text-xs text-slate-400 mt-1">
          {user?.role === 'ADMIN'
            ? 'Track, edit, and mark attendance sheets for all staff members.'
            : 'Check-in and review your personal attendance records history.'}
        </p>
      </div>

      {user?.role === 'ADMIN' ? (
        <>
          {/* Admin Date Selector & Search */}
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <Calendar size={18} className="text-brand-400" />
              <span className="text-sm font-semibold text-slate-300">Target Date:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-dark-900/50 border border-white/10 rounded-lg text-slate-200 py-1.5 px-3 focus:outline-none focus:border-brand-500 text-sm"
              />
            </div>

            <div className="relative w-full sm:w-72">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..."
                className="w-full pl-9 pr-4 py-2 bg-dark-900/50 border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-brand-500 text-sm"
              />
            </div>
          </div>

          {/* Admin Marking Sheet */}
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <Loader2 size={36} className="animate-spin text-brand-500" />
                <p className="text-slate-400 text-sm">Loading attendance sheet...</p>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="text-center py-20 text-slate-500">No active employees found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-dark-900/40 text-slate-400 text-xs uppercase font-bold tracking-wider">
                      <th className="py-4 px-6">Staff Profile</th>
                      <th className="py-4 px-6">Current Status</th>
                      <th className="py-4 px-6 text-center">Update / Mark Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {filteredEmployees.map((emp) => {
                      const status = getEmployeeStatus(emp.id);
                      return (
                        <tr key={emp.id} className="hover:bg-white/[0.01] transition-colors">
                          <td className="py-4 px-6">
                            <div>
                              <p className="font-bold text-white">{emp.name}</p>
                              <p className="text-xs text-slate-400 font-mono">
                                {emp.employeeId} • {emp.designation}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {status ? (
                              <span className={`inline-flex items-center space-x-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                                status === 'PRESENT'
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : status === 'HALF_DAY'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                  : 'bg-red-500/10 text-red-400 border-red-500/20'
                              }`}>
                                {status === 'PRESENT' && <CheckCircle size={12} />}
                                {status === 'HALF_DAY' && <Clock size={12} />}
                                {status === 'ABSENT' && <XCircle size={12} />}
                                <span className="capitalize">{status.replace('_', ' ').toLowerCase()}</span>
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-slate-500 italic bg-white/5 px-2 py-0.5 rounded">
                                Unmarked
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center items-center space-x-2">
                              {/* PRESENT BUTTON */}
                              <button
                                onClick={() => handleMarkStatus(emp.id, 'PRESENT')}
                                disabled={markingId !== null}
                                className={`
                                  px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 border
                                  ${status === 'PRESENT'
                                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30'
                                  }
                                `}
                              >
                                {markingId === `${emp.id}-PRESENT` ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <CheckCircle size={12} />
                                )}
                                <span>Present</span>
                              </button>

                              {/* HALF DAY BUTTON */}
                              <button
                                onClick={() => handleMarkStatus(emp.id, 'HALF_DAY')}
                                disabled={markingId !== null}
                                className={`
                                  px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 border
                                  ${status === 'HALF_DAY'
                                    ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-amber-400 hover:border-amber-500/30'
                                  }
                                `}
                              >
                                {markingId === `${emp.id}-HALF_DAY` ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Clock size={12} />
                                )}
                                <span>Half Day</span>
                              </button>

                              {/* ABSENT BUTTON */}
                              <button
                                onClick={() => handleMarkStatus(emp.id, 'ABSENT')}
                                disabled={markingId !== null}
                                className={`
                                  px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 border
                                  ${status === 'ABSENT'
                                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/10'
                                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-red-400 hover:border-red-500/30'
                                  }
                                `}
                              >
                                {markingId === `${emp.id}-ABSENT` ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <XCircle size={12} />
                                )}
                                <span>Absent</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Staff Attendance History Log */
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <h3 className="text-lg font-bold text-white">Your Check-In Logs</h3>
          </div>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 size={36} className="animate-spin text-brand-500" />
              <p className="text-slate-400 text-sm">Fetching logs history...</p>
            </div>
          ) : attendanceRecords.length === 0 ? (
            <div className="text-center py-20 text-slate-500">No attendance logs logged yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-dark-900/40 text-slate-400 text-xs uppercase font-bold tracking-wider">
                    <th className="py-4 px-6">Work Date</th>
                    <th className="py-4 px-6">Status Logged</th>
                    <th className="py-4 px-6">Clock Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {attendanceRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="py-4 px-6 font-semibold text-white">
                        {new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center space-x-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                          record.status === 'PRESENT'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : record.status === 'HALF_DAY'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {record.status === 'PRESENT' && <CheckCircle size={12} />}
                          {record.status === 'HALF_DAY' && <Clock size={12} />}
                          {record.status === 'ABSENT' && <XCircle size={12} />}
                          <span className="capitalize">{record.status.replace('_', ' ').toLowerCase()}</span>
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-400 text-xs">
                        Checked-in: {new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
