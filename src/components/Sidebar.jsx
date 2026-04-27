import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, ClipboardList, FileText,
  LogOut, BookOpen, Star, BarChart2
} from 'lucide-react';

const adminLinks = [
  { to: '/admin',          icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/admin/forms',    icon: ClipboardList,   label: 'Manage Forms'},
  { to: '/admin/create',   icon: FileText,         label: 'Create Form' },
];

const studentLinks = [
  { to: '/student',         icon: BookOpen, label: 'My Feedback'  },
  { to: '/student/results', icon: Star,     label: 'Results'      },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-surface-card border-r border-surface-border flex flex-col z-30">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-surface-border">
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
          <BarChart2 className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg text-white tracking-tight">FeedbackPro</span>
      </div>

      {/* User badge */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-3 bg-surface rounded-xl px-3 py-2.5">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-primary-400 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin' || to === '/student'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
               ${isActive
                 ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/40'
                 : 'text-slate-400 hover:bg-surface hover:text-slate-100'}`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-surface-border">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
