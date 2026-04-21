import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useSession from '../hooks/useSession';
import { useTheme } from '../store/ThemeStore';
import { roleBadge } from '../lib/formatters';
import Badge from './Badge';

const TopBar = () => {
  const { isAuthenticated, user, signOut } = useSession();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => { signOut(); navigate('/'); setProfileOpen(false); };

  const dashLink = () => {
    if (!user) return '/';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'DOCTOR') return '/physician';
    return '/hub';
  };

  const ThemeBtn = ({ cls = '' }) => (
    <button onClick={toggleTheme} aria-label="Toggle theme"
      className={`p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all ${cls}`}>
      {isDark
        ? <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>
        : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
      }
    </button>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center font-extrabold text-white text-sm shadow-lg shadow-teal-500/30 group-hover:scale-110 transition-transform">M</div>
            <span className="font-extrabold text-xl tracking-tight dark:text-white">MediSync</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-5">
            {isAuthenticated ? (
              <>
                <Link to={dashLink()} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Dashboard</Link>
                <Link to="/directory" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Physicians</Link>
                <Link to="/visits" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Visits</Link>
                <ThemeBtn />
                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-indigo-500 rounded-full flex items-center justify-center font-bold text-sm text-white">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[100px] truncate">{user?.name}</span>
                    <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 z-50 animate-scale-up overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">{user?.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{user?.email}</p>
                          <Badge className={`mt-1.5 ${roleBadge(user?.role)}`}>{user?.role}</Badge>
                        </div>
                        <div className="py-1">
                          <Link to={dashLink()} onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">Dashboard</Link>
                          <button onClick={handleSignOut} className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">Sign out</button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <ThemeBtn />
                <Link to="/signin" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Sign in</Link>
                <Link to="/signup" className="btn-accent text-sm !py-2 !px-5">Get started</Link>
              </>
            )}
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-1">
            <ThemeBtn />
            <button className="p-2" onClick={() => setMenuOpen(!menuOpen)}>
              <svg className="w-6 h-6 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-lg animate-slide-in">
          <div className="px-4 py-4 space-y-2">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-indigo-500 rounded-full flex items-center justify-center font-bold text-white">{user?.name?.charAt(0)?.toUpperCase()}</div>
                  <div>
                    <p className="font-semibold dark:text-white text-sm">{user?.name}</p>
                    <Badge className={roleBadge(user?.role)}>{user?.role}</Badge>
                  </div>
                </div>
                <Link to={dashLink()} onClick={() => setMenuOpen(false)} className="block py-2 font-medium text-sm dark:text-slate-200">Dashboard</Link>
                <Link to="/directory" onClick={() => setMenuOpen(false)} className="block py-2 font-medium text-sm dark:text-slate-200">Physicians</Link>
                <Link to="/visits" onClick={() => setMenuOpen(false)} className="block py-2 font-medium text-sm dark:text-slate-200">Visits</Link>
                <button onClick={() => { handleSignOut(); setMenuOpen(false); }} className="block py-2 font-medium text-sm text-rose-600">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/signin" onClick={() => setMenuOpen(false)} className="block py-2 font-medium text-sm dark:text-slate-200">Sign in</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="block py-2 font-bold text-sm text-teal-600">Get started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default TopBar;
