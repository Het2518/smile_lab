import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  Compass,
  ExternalLink,
  FolderGit2,
  Home,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Palette,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { PageSkeleton } from '../components/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/homepage', label: 'Homepage & Hero', icon: Home, roles: ['super_admin', 'admin'] },
  { to: '/admin/people', label: 'People & Team', icon: Users },
  { to: '/admin/research', label: 'Research Themes', icon: Compass },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/publications', label: 'Publications', icon: BookOpen },
  { to: '/admin/news', label: 'News & Activities', icon: Newspaper },
  { to: '/admin/applications', label: 'Applications', icon: Briefcase },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/messages', label: 'Inquiries', icon: Mail },
  { to: '/admin/settings', label: 'Theme & Settings', icon: Palette, roles: ['super_admin', 'admin'] },
  { to: '/admin/users', label: 'Users & Audit Logs', icon: Shield, roles: ['super_admin', 'admin'] },
];

export function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return <PageSkeleton />;
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  const visibleNav = NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(user.role));

  const handleLogout = async () => {
    await logout();
    notify('Signed out of Admin CMS', 'info');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#06122e] text-[#cfd9f5]">
      <div className="px-5 py-5 border-b border-[#182d63] flex items-center justify-between">
        <div>
          <span className="font-display font-extrabold text-white text-lg block leading-tight">
            SMILE Lab CMS
          </span>
          <span className="text-xs text-[#9be06a] font-semibold">DAU Gandhinagar</span>
        </div>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-white hover:bg-[#142759]"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#5bb02a] text-white font-semibold'
                    : 'text-[#b8c6ec] hover:bg-[#112456] hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#182d63] space-y-3">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-[#2a4790] text-xs font-semibold text-white hover:bg-[#112456]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Open Public Website
        </Link>
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <div className="font-semibold text-white truncate">{user.name}</div>
            <div className="text-[#8fa3d6] uppercase text-[10px] tracking-wider">
              {user.role.replace('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-lg text-rose-300 hover:bg-rose-950/60 hover:text-white cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6fb] text-[#0d1530]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-[#dde2ef] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#dde2ef] text-[#0b2a5e]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-sm sm:text-base text-[#0b2a5e]">
              SMILE Lab Content Management System
            </span>
          </div>
          <Link
            to="/"
            className="text-xs sm:text-sm font-semibold text-[#2f7d12] hover:underline"
          >
            ← Public Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
