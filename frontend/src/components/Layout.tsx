import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  FileSpreadsheet,
  CheckSquare,
  CreditCard,
  User,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'STAFF'] },
    { name: 'Staff Management', href: '/staff', icon: Users, roles: ['ADMIN'] },
    { name: 'Departments', href: '/departments', icon: Building2, roles: ['ADMIN'] },
    { name: 'Attendance', href: '/attendance', icon: CalendarCheck, roles: ['ADMIN', 'STAFF'] },
    { name: 'Leave Requests', href: '/leaves', icon: FileSpreadsheet, roles: ['ADMIN', 'STAFF'] },
    { name: 'Tasks Board', href: '/tasks', icon: CheckSquare, roles: ['ADMIN', 'STAFF'] },
    { name: 'Payroll & Payments', href: '/payroll', icon: CreditCard, roles: ['ADMIN', 'STAFF'] },
    { name: 'My Profile', href: '/profile', icon: User, roles: ['ADMIN', 'STAFF'] },
    { name: 'Settings', href: '/settings', icon: Settings, roles: ['ADMIN', 'STAFF'] },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNavigation = navigation.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col md:flex-row text-slate-100">
      {/* Decorative background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '4s' }}></div>

      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between px-6 py-4 glass-panel border-b border-white/5 z-20">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-lg">
            S
          </div>
          <span className="font-bold text-lg tracking-wider text-white">StaffFlow</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-300 hover:text-white focus:outline-none"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 glass-panel border-r border-white/5 z-30 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen flex flex-col justify-between
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-6">
          {/* Logo */}
          <div className="hidden md:flex items-center space-x-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-black text-xl text-white shadow-lg shadow-brand-500/20">
              S
            </div>
            <span className="font-extrabold text-xl tracking-wider text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">StaffFlow</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
                    ${isActive
                      ? 'bg-brand-600 text-white font-medium shadow-lg shadow-brand-600/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  <item.icon size={20} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-white transition-colors'} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile footer info */}
        <div className="p-4 border-t border-white/5 bg-dark-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-brand-400 border border-white/10 shrink-0">
                {user?.name.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate capitalize">{user?.role.toLowerCase()}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden max-h-screen">
        {/* Top bar with page title and widgets (Desktop only) */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-white/5 glass-panel-light">
          <div>
            <h1 className="text-xl font-bold text-white capitalize">
              {location.pathname.substring(1).replace('-', ' ') || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-400">
              Session role: <strong className="text-brand-400 uppercase">{user?.role}</strong>
            </span>
            <div className="h-4 w-px bg-white/10"></div>
            <div className="text-sm font-medium text-slate-300">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
