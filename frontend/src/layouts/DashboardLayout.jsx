import { BookOpen, FileText, Home, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ROLE_LABELS } from '../constants/roles.js';
import { useAuth } from '../hooks/useAuth.js';

const DEFAULT_ADMIN_NAV = [
  { label: 'Document Management', to: '/admin', icon: FileText },
];

export const DashboardLayout = ({
  portalTitle = 'Admin Dashboard',
  navItems = DEFAULT_ADMIN_NAV,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-navy-950 text-slate-200 md:flex md:flex-col">
        <div className="flex items-center gap-2.5 border-b border-navy-800 px-5 py-4">
          <BookOpen className="h-5 w-5 text-amber-200" aria-hidden="true" />
          <span className="font-serif text-sm font-bold text-white">{portalTitle}</span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon || FileText;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-navy-800 font-medium text-white'
                      : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-navy-800 p-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-300 hover:bg-navy-800 hover:text-white"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Public Journal Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-amber-200 hover:bg-navy-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle dashboard menu"
              className="rounded p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="font-serif text-lg font-bold text-navy-900">{portalTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm font-medium text-slate-700">{user.name}</span>
                <Badge tone="navy">{ROLE_LABELS[user.role] || user.role}</Badge>
              </div>
            )}
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </header>

        {mobileNavOpen && (
          <div className="border-b border-slate-200 bg-navy-950 p-3 text-slate-200 md:hidden">
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded px-3 py-2 text-sm text-white hover:bg-navy-800"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/"
                onClick={() => setMobileNavOpen(false)}
                className="block rounded px-3 py-2 text-sm text-slate-300 hover:bg-navy-800"
              >
                Public Journal Site
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
