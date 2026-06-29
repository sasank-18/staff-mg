import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  User,
  Mail,
  Briefcase,
  Phone,
  Calendar,
  DollarSign,
  Building,
  ShieldAlert
} from 'lucide-react';

interface Department {
  name: string;
  code: string;
}

interface EmployeeDetails {
  employeeId: string;
  name: string;
  phone: string | null;
  designation: string;
  joinDate: string;
  salary: number;
  status: string;
  profilePhoto: string | null;
  department: Department;
}

interface ProfileData {
  id: string;
  email: string;
  role: 'ADMIN' | 'STAFF';
  employee: EmployeeDetails | null;
}

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to load profile details', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-brand-500 animate-spin"></div>
        <p className="text-slate-400 text-sm">Fetching profile details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white">Your Professional Profile</h2>
        <p className="text-xs text-slate-400 mt-1">Review your corporate credentials, departments affiliations, and compensation stats.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Main Avatar Card */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <img
              src={profile?.employee?.profilePhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={profile?.employee?.name || 'User'}
              className="w-28 h-28 rounded-full object-cover border-2 border-brand-500/30 p-1 bg-dark-900"
            />
            <span className="absolute bottom-0 right-1 bg-brand-600 text-[10px] font-extrabold uppercase tracking-widest text-white border border-brand-500 py-0.5 px-2 rounded-full shadow-lg">
              {profile?.role}
            </span>
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">
              {profile?.employee?.name || 'System Administrator'}
            </h3>
            <p className="text-slate-400 text-xs mt-1">
              {profile?.employee?.designation || 'Corporate Operations Admin'}
            </p>
          </div>

          <div className="w-full pt-4 border-t border-white/5 text-xs text-slate-400 space-y-2.5 text-left">
            <p className="flex items-center space-x-2">
              <Mail size={14} className="text-slate-500 shrink-0" />
              <span className="truncate">{profile?.email}</span>
            </p>
            {profile?.employee?.phone && (
              <p className="flex items-center space-x-2">
                <Phone size={14} className="text-slate-500 shrink-0" />
                <span>{profile.employee.phone}</span>
              </p>
            )}
          </div>
        </div>

        {/* Card 2: Professional / Corporate Details */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-2 space-y-6">
          <div className="border-b border-white/5 pb-3">
            <h4 className="font-bold text-white text-md">Corporate Identity Records</h4>
            <p className="text-xs text-slate-550 mt-0.5">Assigned operational and administrative data.</p>
          </div>

          {profile?.role === 'STAFF' && profile.employee ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Employee ID */}
              <div className="flex items-start space-x-3">
                <div className="p-2.5 bg-slate-800 text-slate-400 rounded-lg">
                  <User size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Employee ID
                  </span>
                  <span className="font-mono text-sm font-bold text-white">
                    {profile.employee.employeeId}
                  </span>
                </div>
              </div>

              {/* Department */}
              <div className="flex items-start space-x-3">
                <div className="p-2.5 bg-slate-800 text-slate-400 rounded-lg">
                  <Building size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Corporate Department
                  </span>
                  <span className="text-sm font-bold text-white">
                    {profile.employee.department.name} ({profile.employee.department.code})
                  </span>
                </div>
              </div>

              {/* Designation */}
              <div className="flex items-start space-x-3">
                <div className="p-2.5 bg-slate-800 text-slate-400 rounded-lg">
                  <Briefcase size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Assigned Role Title
                  </span>
                  <span className="text-sm font-bold text-white">
                    {profile.employee.designation}
                  </span>
                </div>
              </div>

              {/* Join Date */}
              <div className="flex items-start space-x-3">
                <div className="p-2.5 bg-slate-800 text-slate-400 rounded-lg">
                  <Calendar size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Joining Date
                  </span>
                  <span className="text-sm font-bold text-white">
                    {new Date(profile.employee.joinDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              {/* Base Salary */}
              <div className="flex items-start space-x-3 md:col-span-2 border-t border-white/5 pt-4">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-450 rounded-lg">
                  <DollarSign size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Approved Monthly Compensation (Gross)
                  </span>
                  <span className="text-lg font-black text-white">
                    ₹{profile.employee.salary.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Admin view details */
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
              <ShieldAlert size={48} className="text-brand-500" />
              <div className="space-y-1">
                <p className="text-slate-200 font-bold">Full System Privileges</p>
                <p className="text-slate-500 text-xs max-w-xs">
                  Your credentials possess full global permissions. You do not have restricted staff files associated.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
