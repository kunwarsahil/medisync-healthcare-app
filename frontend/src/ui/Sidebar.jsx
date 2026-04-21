import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthSession from '../hooks/useSession';
import { useThemePreference } from '../store/ThemeStore';
import StatusBadge from './Badge';
import { getRoleBadgeStyle } from '../lib/formatters';

/* ── SVG icon helper ───────────────────────────────── */
const SvgIcon = ({ pathData, ...props }) => (
  <svg className="w-[18px] h-[18px] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d={pathData} />
  </svg>
);

const ICON_PATHS = {
  dashboard: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  physicians: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  calendar:   "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  addNew:     "M12 4v16m8-8H4",
  clipboard:  "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  lightMode:  "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z",
  darkMode:   "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z",
  signOut:    "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  heartLogo:  "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
};

const SidebarNavigation = () => {
  const { currentUser, handleSignOut, isAdminRole, isDoctorRole, isPatientRole } = useAuthSession();
  const { isDarkMode, toggleThemeMode } = useThemePreference();
  const navigateTo = useNavigate();

  const handleSessionLogout = () => { handleSignOut(); navigateTo('/'); };

  const navigationItems = [];

  if (isAdminRole) {
    navigationItems.push(
      { routePath: '/admin',     iconKey: 'dashboard',  displayLabel: 'Dashboard' },
      { routePath: '/directory', iconKey: 'physicians', displayLabel: 'Physicians' },
      { routePath: '/visits',    iconKey: 'clipboard',  displayLabel: 'All Visits' },
    );
  } else if (isDoctorRole) {
    navigationItems.push(
      { routePath: '/physician', iconKey: 'dashboard',  displayLabel: 'Dashboard' },
      { routePath: '/visits',    iconKey: 'calendar',   displayLabel: 'My Schedule' },
      { routePath: '/directory', iconKey: 'physicians', displayLabel: 'Colleagues' },
    );
  } else if (isPatientRole) {
    navigationItems.push(
      { routePath: '/hub',       iconKey: 'dashboard',  displayLabel: 'Dashboard' },
      { routePath: '/schedule',  iconKey: 'addNew',     displayLabel: 'Book Visit' },
      { routePath: '/visits',    iconKey: 'calendar',   displayLabel: 'My Visits' },
      { routePath: '/directory', iconKey: 'physicians', displayLabel: 'Physicians' },
    );
  }

  return (
    <aside className="sidebar hide-scrollbar">
      {/* Brand */}
      <div className="px-5 pt-6 pb-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/25">
          <SvgIcon pathData={ICON_PATHS.heartLogo} className="w-[18px] h-[18px] text-white" />
        </div>
        <div>
          <h1 className="font-bold text-[15px] text-slate-900 dark:text-white tracking-tight leading-none">MediSync</h1>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider uppercase mt-0.5">Healthcare</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 overflow-y-auto hide-scrollbar">
        <p className="px-7 mb-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Menu</p>
        <div className="space-y-0.5">
          {navigationItems.map(navItem => (
            <NavLink key={navItem.routePath} to={navItem.routePath} end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <SvgIcon pathData={ICON_PATHS[navItem.iconKey]} />
              <span>{navItem.displayLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer Controls */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <button onClick={toggleThemeMode} className="sidebar-link w-full">
          <SvgIcon pathData={isDarkMode ? ICON_PATHS.lightMode : ICON_PATHS.darkMode} />
          <span>{isDarkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
            {currentUser?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-slate-800 dark:text-white truncate">{currentUser?.name}</p>
            <StatusBadge className={`!text-[10px] !px-1.5 !py-0.5 ${getRoleBadgeStyle(currentUser?.role)}`}>{currentUser?.role}</StatusBadge>
          </div>
        </div>

        <button onClick={handleSessionLogout} className="sidebar-link w-full text-red-500 dark:text-red-400 hover:!bg-red-50 dark:hover:!bg-red-950/30">
          <SvgIcon pathData={ICON_PATHS.signOut} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};

/* ── Mobile Header Bar ── */
export const MobileHeaderBar = ({ onToggleSidebar }) => {
  const { currentUser } = useAuthSession();
  return (
    <header className="lg:hidden sticky top-0 z-50 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center">
          <SvgIcon pathData={ICON_PATHS.heartLogo} className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-bold text-sm text-slate-900 dark:text-white">MediSync</span>
      </div>
      <button onClick={onToggleSidebar} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
        <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </header>
  );
};

/* ── Mobile Overlay Wrapper ── */
export const MobileSidebarOverlay = ({ isVisible, onDismiss, children }) => {
  if (!isVisible) return null;
  return (
    <div className="lg:hidden fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onDismiss} />
      <div className="absolute left-0 top-0 h-full animate-slide-right">{children}</div>
    </div>
  );
};

export default SidebarNavigation;
