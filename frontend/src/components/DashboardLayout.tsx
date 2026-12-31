import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  QrCode,
  Settings,
  UploadCloud,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { InstallAppButton } from './PWAInstallPrompt';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/upload', label: 'Upload Files', icon: UploadCloud },
  { to: '/dashboard/qr-codes', label: 'My QR Codes', icon: QrCode },
  { to: '/dashboard/files', label: 'My Files', icon: FolderOpen },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  { to: '/dashboard/help', label: 'Help & Support', icon: HelpCircle },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFF1F4]/30 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-neutral-100 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center px-6 border-b border-neutral-100">
          <Logo className="text-2xl" />
        </div>

        <div className="p-4">
          <Link
            to="/dashboard/upload"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FE2C55] px-4 py-2.5 text-sm font-bold text-white shadow-pink hover:bg-[#E02449] transition"
          >
            <Plus className="h-4 w-4" />
            Quick Upload
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#FFF1F4] text-[#FE2C55]'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-[#111111]'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-neutral-100 p-4">
          <div className="mb-3 px-2">
            <p className="text-xs font-bold text-[#111111] truncate">{user?.name}</p>
            <p className="text-[11px] text-neutral-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-600 hover:bg-red-50 hover:text-red-600 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <Logo className="text-2xl" />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-neutral-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-[#FFF1F4] text-[#FE2C55]'
                        : 'text-neutral-600'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-neutral-100 bg-white px-4 lg:hidden">
          <Logo className="text-xl" />
          <div className="flex items-center gap-2">
            <InstallAppButton />
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-neutral-700 hover:bg-neutral-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
