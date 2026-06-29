import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Users,
  CheckCircle2,
  XCircle,
  DollarSign,
  PlusCircle,
  Activity,
  UserCheck
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface Metrics {
  totalStaff: number;
  presentToday: number;
  absentToday: number;
  halfDayToday: number;
  departmentsCount: number;
  pendingSalary: number;
}

interface DeptDist {
  name: string;
  code: string;
  count: number;
}

interface ActivityLog {
  id: string;
  action: string;
  details: string;
  userName: string;
  createdAt: string;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [deptDist, setDeptDist] = useState<DeptDist[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [attendanceMarkedToday, setAttendanceMarkedToday] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard');
      setMetrics(response.data.metrics);
      setDeptDist(response.data.departmentDistribution);
      setActivities(response.data.recentActivities);

      // Check if current user (staff) marked attendance today
      if (user?.role === 'STAFF') {
        const attResponse = await api.get(`/attendance?date=${new Date().toISOString().split('T')[0]}`);
        if (attResponse.data && attResponse.data.length > 0) {
          setAttendanceMarkedToday(true);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const handleMarkAttendance = async (status: 'PRESENT' | 'HALF_DAY') => {
    setMarkingAttendance(true);
    try {
      await api.post('/attendance/mark', { status });
      setAttendanceMarkedToday(true);
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to mark attendance', error);
    } finally {
      setMarkingAttendance(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-brand-500 animate-spin"></div>
        <p className="text-slate-400 text-sm">Loading dashboard metrics...</p>
      </div>
    );
  }

  // Chart Color Palette
  const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#f43f5e', '#eab308'];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative z-10">
          <h2 className="text-2xl font-black text-white">Hello, {user?.name}!</h2>
          <p className="text-slate-400 text-sm mt-1">
            {user?.role === 'ADMIN'
              ? "Here is what's happening across your departments today."
              : "Here's a summary of your schedule, tasks, and attendance."}
          </p>
        </div>
        
        {/* Quick Actions / Attendance Trigger */}
        <div className="flex flex-wrap gap-3 relative z-10">
          {user?.role === 'ADMIN' ? (
            <>
              <button
                onClick={() => window.location.href = '/staff'}
                className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-brand-600/10 hover:shadow-brand-500/25 transition-all text-sm glow-hover"
              >
                <PlusCircle size={18} />
                <span>Add Employee</span>
              </button>
              <button
                onClick={() => window.location.href = '/payroll'}
                className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2.5 rounded-xl font-semibold transition-all text-sm"
              >
                <DollarSign size={18} />
                <span>Process Payroll</span>
              </button>
            </>
          ) : (
            <div className="glass-panel-light px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-300">Daily Attendance:</span>
              {attendanceMarkedToday ? (
                <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  <UserCheck size={14} /> Marked Present
                </span>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleMarkAttendance('PRESENT')}
                    disabled={markingAttendance}
                    className="bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-bold px-3 py-1 rounded-lg transition-all"
                  >
                    Check In
                  </button>
                  <button
                    onClick={() => handleMarkAttendance('HALF_DAY')}
                    disabled={markingAttendance}
                    className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-bold px-3 py-1 rounded-lg transition-all"
                  >
                    Half Day
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Staff / Department Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex items-center space-x-4">
          <div className="p-3 bg-brand-600/10 text-brand-400 rounded-xl border border-brand-500/10">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Staff</p>
            <p className="text-2xl font-black text-white mt-1">{metrics?.totalStaff || 0}</p>
          </div>
        </div>

        {/* Present Today Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/10">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Present Today</p>
            <p className="text-2xl font-black text-white mt-1">
              {metrics?.presentToday || 0}
              <span className="text-xs font-medium text-slate-400 ml-1">
                ({metrics?.halfDayToday ? `+${metrics.halfDayToday} Half Day` : 'full day'})
              </span>
            </p>
          </div>
        </div>

        {/* Absent Today Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex items-center space-x-4">
          <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/10">
            <XCircle size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Absent Today</p>
            <p className="text-2xl font-black text-white mt-1">{metrics?.absentToday || 0}</p>
          </div>
        </div>

        {/* Pending Salary Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex items-center space-x-4">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/10">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Payroll</p>
            <p className="text-2xl font-black text-white mt-1">
              ₹{metrics?.pendingSalary?.toLocaleString('en-IN') || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Main Charts & Activity Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Chart Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Department Distribution</h3>
            <p className="text-xs text-slate-400">Overview of employees across different teams.</p>
          </div>
          
          <div className="h-[250px] w-full mt-6">
            {deptDist.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptDist} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="code" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f8fafc' }}
                    labelStyle={{ fontWeight: 'bold', color: '#6366f1' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {deptDist.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                No department data available.
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <Activity size={18} className="text-brand-400" />
              <h3 className="text-lg font-bold text-white">System Timeline</h3>
            </div>
            <p className="text-xs text-slate-400">Recent activities and changes performed.</p>
          </div>

          <div className="mt-6 flex-1 overflow-y-auto max-h-[250px] pr-2 space-y-4">
            {activities.length > 0 ? (
              activities.map((act) => (
                <div key={act.id} className="relative pl-6 border-l border-white/5 text-xs group">
                  <div className="absolute top-1 left-[-4px] w-2 h-2 rounded-full bg-brand-500 group-hover:bg-indigo-400 transition-colors"></div>
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-slate-200 capitalize">{act.action.replace('_', ' ').toLowerCase()}</p>
                    <span className="text-[10px] text-slate-500">
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-400 mt-1">{act.details}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">By: {act.userName}</p>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm py-8">
                No activity logged yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
