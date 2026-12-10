import { BookOpen, ChevronDown, Menu, Shield, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ROLES } from '../../constants/roles.js';
import { TEMP_JOURNAL_META } from '../../data/tempJournalData.js';
import { useAuth } from '../../hooks/useAuth.js';

const ABOUT_LINKS = [
  { label: 'About the Journal', to: '/about' },
  { label: 'Aims and Scope', to: '/aims-and-scope' },
];

const EDITORIAL_LINKS = [
  { label: 'Editorial Board', to: '/editorial-board' },
  { label: 'Reviewers Board', to: '/reviewers-board' },
  { label: 'Executive Team', to: '/executive-team' },
];

const GUIDELINE_LINKS = [
  { label: 'Author Guidelines', to: '/author-guidelines' },
  { label: 'Publication Ethics', to: '/publication-ethics' },
  { label: 'Peer Review Policy', to: '/peer-review-policy' },
  { label: 'Copyright Policy', to: '/copyright-policy' },
  { label: 'Open Access Policy', to: '/open-access-policy' },
];

const DEMO_PORTAL_LINKS = [
  { label: 'Author Portal (Demo Mode)', to: '/demo/author' },
  { label: 'Reviewer Portal (Demo Mode)', to: '/demo/reviewer' },
  { label: 'Editor & Analytics (Demo Mode)', to: '/demo/editor' },
];

const NavDropdown = ({ label, items, badge }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1 rounded px-2 py-2 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900"
      >
        <span>{label}</span>
        {badge && (
          <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gold-700">
            {badge}
          </span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-40 w-60 rounded-md border border-slate-200 bg-white py-1.5 shadow-md"
        >
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-navy-50 font-medium text-navy-900'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
};

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === ROLES.SUPER_ADMIN;

  const linkClass = ({ isActive }) =>
    `rounded px-2 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-navy-50 text-navy-900' : 'text-slate-700 hover:bg-navy-50 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="border-b border-navy-950 bg-navy-900 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <span>
            {TEMP_JOURNAL_META.reviewModel} &bull; ISSN: {TEMP_JOURNAL_META.issn}
          </span>
          <div className="flex items-center gap-4">
            <Link to="/demo/author" className="text-amber-200 hover:text-white">
              Author / Reviewer / Editor Portals (Demo Mode)
            </Link>
            <Link to={isAdmin ? '/admin' : '/admin/login'} className="font-medium hover:text-white">
              {isAdmin ? 'Admin Dashboard' : 'Admin Portal'}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-navy-800 bg-navy-900 text-amber-200">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-bold leading-tight text-navy-900 sm:text-lg">
              {TEMP_JOURNAL_META.shortTitle}
            </p>
            <p className="truncate text-[11px] uppercase tracking-wider text-slate-500">
              {TEMP_JOURNAL_META.accessModel} &bull; {TEMP_JOURNAL_META.frequency}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavDropdown label="About Journal" items={ABOUT_LINKS} />
          <NavDropdown label="Editorial Board" items={EDITORIAL_LINKS} />
          <NavDropdown label="Guidelines" items={GUIDELINE_LINKS} />
          <NavLink to="/current-issue" className={linkClass}>
            Current Issue
          </NavLink>
          <NavLink to="/archives" className={linkClass}>
            Archives
          </NavLink>
          <NavLink to="/faq" className={linkClass}>
            FAQ
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact
          </NavLink>
          <NavDropdown label="Portals" items={DEMO_PORTAL_LINKS} badge="Demo" />
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-navy-800"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="rounded-md p-2 text-slate-700 hover:bg-slate-100 xl:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 xl:hidden">
          <div className="space-y-4">
            <div className="space-y-1">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-navy-900"
              >
                Home
              </NavLink>
              <NavLink
                to="/current-issue"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Current Issue
              </NavLink>
              <NavLink
                to="/archives"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Archives
              </NavLink>
              <NavLink
                to="/faq"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                FAQ
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Contact
              </NavLink>
            </div>

            {[
              { title: 'About Journal', links: ABOUT_LINKS },
              { title: 'Editorial Board', links: EDITORIAL_LINKS },
              { title: 'Guidelines & Policies', links: GUIDELINE_LINKS },
              { title: 'Portals (Demo Mode)', links: DEMO_PORTAL_LINKS },
            ].map((group) => (
              <div key={group.title} className="border-t border-slate-100 pt-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {group.title}
                </p>
                {group.links.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-1 text-sm text-slate-700"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            ))}

            <div className="border-t border-slate-100 pt-3">
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md bg-navy-900 px-3 py-2 text-center text-sm font-medium text-white"
              >
                {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
