import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { BrandLogo } from '../components/common/BrandLogo';

const ADMIN_NAV = [
  { label: 'Ringkasan', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Profil ALC', to: '/admin/profil', icon: Building2, end: false },
  { label: 'Unit Pendidikan', to: '/admin/unit', icon: BookOpen, end: false },
  { label: 'Pengajar & Pengelola', to: '/admin/pengajar', icon: Users, end: false },
  { label: 'Galeri Foto & Video', to: '/admin/galeri', icon: Image, end: false },
  { label: 'Artikel & Info', to: '/admin/artikel', icon: Newspaper, end: false },
  { label: 'Kontak & Pengaturan', to: '/admin/pengaturan', icon: Settings, end: false },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-[var(--alc-offwhite)] text-[var(--alc-ink)]">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--alc-border)] bg-white lg:flex">
        <div className="border-b border-[var(--alc-border)] p-4">
          <Link to="/admin" aria-label="Dashboard Admin ALC">
            <BrandLogo variant="header" showText={false} />
          </Link>
          <p className="mt-2 font-heading text-sm font-bold text-[var(--alc-navy)]">
            Panel Admin ALC
          </p>
          <p className="truncate text-xs text-[var(--alc-ink-subtle)]">{user?.email}</p>
        </div>

        <nav aria-label="Menu Admin" className="flex-1 space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--alc-navy)] text-white'
                      : 'text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)] hover:text-[var(--alc-navy)]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[var(--alc-border)] p-3">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[40px] items-center justify-between rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3 py-2 text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[40px] w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar dari Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar Mobile */}
        <header className="flex items-center justify-between border-b border-[var(--alc-border)] bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Buka menu admin"
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--alc-border)] text-[var(--alc-navy)]"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <span className="font-heading text-base font-bold text-[var(--alc-navy)]">
              Admin ALC
            </span>
          </div>
          <Link
            to="/"
            className="text-xs font-semibold text-[var(--alc-teal)] hover:underline"
          >
            Website Publik
          </Link>
        </header>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="border-b border-[var(--alc-border)] bg-white p-3 lg:hidden">
            <nav className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[42px] items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-[var(--alc-navy)] text-white'
                          : 'text-[var(--alc-ink)] hover:bg-[var(--alc-warm)]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[42px] w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </nav>
          </div>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
