import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useAuth } from '../../hooks/useAuth';
import AccessDeniedScreen from '../AccessDeniedScreen';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Users,
  Video,
  FileText,
  LogOut,
  Star,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Consultations', path: '/admin/consultations', icon: Calendar },
  { label: 'Courses', path: '/admin/courses', icon: BookOpen },
  { label: 'Students', path: '/admin/students', icon: Users },
  { label: 'Workshops', path: '/admin/workshops', icon: Video },
  { label: 'Blog', path: '/admin/blog', icon: FileText },
];

export default function AdminLayout() {
  const { isAuthenticated, isAdmin, profileLoading, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Skeleton className="w-64 h-64 rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AccessDeniedScreen message="Please log in to access the admin panel." />;
  }

  if (!isAdmin) {
    return <AccessDeniedScreen message="You do not have admin privileges to access this area." />;
  }

  const handleLogout = async () => {
    await logout();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const isNavActive = (path: string) => {
    if (path === '/admin') {
      return currentPath === '/admin' || currentPath === '/admin/';
    }
    return currentPath.startsWith(path);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gold-200">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-gold fill-gold" />
          <div>
            <p className="font-heading font-bold text-charcoal text-sm leading-tight">SHRIMADHAV</p>
            <p className="font-body text-xs text-warm-gray">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, path, icon: Icon }) => {
          const active = isNavActive(path);
          return (
            <button
              key={path}
              onClick={() => {
                navigate({ to: path as '/' });
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-body font-medium transition-all duration-200 text-left ${
                active
                  ? 'bg-gold text-white shadow-gold'
                  : 'text-charcoal hover:bg-gold-50 hover:text-gold'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-gold-200">
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start text-warm-gray hover:text-red-600 hover:bg-red-50 font-body text-sm rounded-xl"
        >
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex items-center gap-2 px-3 py-2 text-xs text-warm-gray hover:text-gold font-body transition-colors mt-1 w-full text-left"
        >
          ← Back to Website
        </button>
      </div>
    </div>
  );

  const activeLabel =
    navItems.find((n) => isNavActive(n.path))?.label ?? 'Admin';

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-white border-r border-gold-200 fixed top-0 left-0 h-full z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-charcoal/40 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-full w-56 bg-white border-r border-gold-200 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-white border-b border-gold-200 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg text-charcoal hover:bg-gold-50 transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="font-heading font-semibold text-charcoal text-sm hidden sm:block">
              {activeLabel}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-body text-warm-gray hidden sm:block">Admin</span>
            <div className="w-7 h-7 rounded-full bg-gold-100 flex items-center justify-center">
              <Star className="w-3.5 h-3.5 text-gold" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
