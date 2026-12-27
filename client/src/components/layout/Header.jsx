import React, { useState, useContext, useEffect } from 'react';
import {
  Menu, X, LogOut, Book, Newspaper, Calendar, Home, User,
  Briefcase, PenTool, GraduationCap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Context from '../../Context';

// Sidebar navigation links, rendered from one definition instead of repeating
// near-identical markup per item.
const NAV_ITEMS = [
  { label: 'Dashboard', icon: Home, path: '/dashboard' },
  { label: 'Courses', icon: Book, path: '/courses' },
  { label: 'Journals', icon: Newspaper, path: '/journals' },
  { label: 'Books', icon: Book, path: '/books' },
  { label: 'Conferences', icon: Briefcase, path: '/conferences' },
  { label: 'Patents', icon: PenTool, path: '/patents' },
  { label: 'Events', icon: Calendar, path: '/events' },
];

function initials(user) {
  return `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
}

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;
  const navigate = useNavigate();

  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen((open) => !open);

  const handleLinkClick = (path) => {
    navigate(path);
    closeSidebar();
  };

  // Close the sidebar on Escape for keyboard users.
  useEffect(() => {
    if (!isSidebarOpen) return undefined;
    const onKeyDown = (e) => { if (e.key === 'Escape') closeSidebar(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSidebarOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">

        <div className="flex items-center gap-3">
          {authUser && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Open menu"
              aria-expanded={isSidebarOpen}
              aria-controls="sidebar-nav"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link to={authUser ? '/dashboard' : '/'} className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-tight text-slate-900">FCMS</span>
              <span className="hidden text-[11px] text-slate-500 sm:block">Faculty Competence</span>
            </span>
          </Link>
        </div>

        {authUser ? (
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-slate-900">
                {authUser.firstName} {authUser.lastName}
              </p>
              {authUser.designation && (
                <p className="text-xs leading-tight text-slate-500">{authUser.designation}</p>
              )}
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {initials(authUser)}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/signin" className="btn btn-secondary">Sign In</Link>
            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
          </div>
        )}
      </div>

      {authUser && (
        <>
          {isSidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
              aria-hidden="true"
              onClick={closeSidebar}
            />
          )}

          {/* Off-canvas sidebar — inert (not focusable / hidden from AT) while closed */}
          <div
            id="sidebar-nav"
            aria-hidden={!isSidebarOpen}
            {...(isSidebarOpen ? {} : { inert: '' })}
            className={`fixed left-0 top-0 z-50 flex h-full w-72 flex-col bg-slate-900 p-4 text-slate-100 shadow-2xl transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          >
            <div className="mb-6 flex items-center justify-between px-2">
              <span className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <span className="text-base font-bold tracking-tight">FCMS</span>
              </span>
              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close menu"
                className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-800/60 px-3 py-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white">
                {initials(authUser)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{authUser.firstName} {authUser.lastName}</p>
                <p className="truncate text-xs text-slate-400">{authUser.emailAddress}</p>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto">
              <ul className="space-y-1">
                {NAV_ITEMS.map(({ label, icon: Icon, path }) => (
                  <li key={path + label}>
                    <button
                      type="button"
                      onClick={() => handleLinkClick(path)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(`/user/${authUser.id}/update`)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    <User className="h-4 w-4 shrink-0" />
                    Update Profile
                  </button>
                </li>
              </ul>
            </nav>

            <button
              type="button"
              onClick={() => handleLinkClick('/signout')}
              className="mt-2 flex w-full items-center gap-3 rounded-lg bg-rose-600/90 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </div>
        </>
      )}
    </header>
  );
};

export default Header;
