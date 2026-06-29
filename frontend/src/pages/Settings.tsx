import React, { useState } from 'react';
import {
  Bell,
  Lock,
  Eye,
  Sliders,
  Database,
  Check
} from 'lucide-react';

export const Settings: React.FC = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [taskReminders, setTaskReminders] = useState(true);
  const [payrollAlerts, setPayrollAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white">System Settings</h2>
        <p className="text-xs text-slate-400 mt-1">Configure your personal interface options and notification schedules.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Navigation Sidebar settings shortcuts */}
        <div className="glass-panel p-4 rounded-2xl border border-white/5 space-y-1 h-fit">
          <button className="w-full flex items-center space-x-3 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-xs font-bold transition-all text-left">
            <Sliders size={16} />
            <span>Preferences Configuration</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-lg text-xs font-semibold transition-all text-left">
            <Bell size={16} />
            <span>Email Alerts</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-lg text-xs font-semibold transition-all text-left">
            <Lock size={16} />
            <span>Security & Password</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-2 space-y-6">
          <div className="border-b border-white/5 pb-3 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-white text-md">General Account Preferences</h4>
              <p className="text-xs text-slate-505 mt-0.5 font-semibold">Tweak interface toggles.</p>
            </div>
            
            {saved && (
              <span className="flex items-center space-x-1 text-[10px] font-bold text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <Check size={12} />
                <span>Settings Saved</span>
              </span>
            )}
          </div>

          <div className="space-y-6">
            {/* Visual Preferences */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Eye size={14} className="text-brand-400" />
                <span>Visual Interface Layout</span>
              </h5>
              
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <p className="text-xs font-bold text-white">Default Dark Mode Theme</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Optimizes battery runtime and display lifespan.</p>
                </div>
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  className="w-9 h-5 bg-slate-700 checked:bg-brand-600 rounded-full cursor-pointer appearance-none transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-[2px] before:left-[2px] checked:before:translate-x-4 before:transition-transform"
                />
              </div>
            </div>

            {/* Notification triggers */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Bell size={14} className="text-brand-400" />
                <span>Alert Configuration</span>
              </h5>
              
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <p className="text-xs font-bold text-white">Daily Attendance Reminders</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Notifies you if clock-in is missed by 10:00 AM.</p>
                </div>
                <input
                  type="checkbox"
                  checked={taskReminders}
                  onChange={(e) => setTaskReminders(e.target.checked)}
                  className="w-9 h-5 bg-slate-700 checked:bg-brand-600 rounded-full cursor-pointer appearance-none transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-[2px] before:left-[2px] checked:before:translate-x-4 before:transition-transform"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <p className="text-xs font-bold text-white">Leave Status Email Alerts</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Triggers email triggers upon manager review.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="w-9 h-5 bg-slate-700 checked:bg-brand-600 rounded-full cursor-pointer appearance-none transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-[2px] before:left-[2px] checked:before:translate-x-4 before:transition-transform"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <p className="text-xs font-bold text-white">Monthly Payroll Processing Emails</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Triggers transfer receipt reports directly to registered emails.</p>
                </div>
                <input
                  type="checkbox"
                  checked={payrollAlerts}
                  onChange={(e) => setPayrollAlerts(e.target.checked)}
                  className="w-9 h-5 bg-slate-700 checked:bg-brand-600 rounded-full cursor-pointer appearance-none transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-[2px] before:left-[2px] checked:before:translate-x-4 before:transition-transform"
                />
              </div>
            </div>

            {/* System Info */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Database size={14} className="text-brand-400" />
                <span>System Details</span>
              </h5>
              <div className="bg-slate-800/20 border border-white/5 p-4 rounded-xl text-xs text-slate-400 space-y-1.5">
                <p>System Version: <strong>v1.0.0-MVP</strong></p>
                <p>Database Platform: <strong>PostgreSQL via Prisma ORM</strong></p>
                <p>Environment: <strong>Development Client Demo</strong></p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-white/5">
            <button
              onClick={handleSave}
              className="bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 px-6 rounded-lg text-xs shadow-lg hover:shadow-brand-500/10 transition-all glow-hover"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
