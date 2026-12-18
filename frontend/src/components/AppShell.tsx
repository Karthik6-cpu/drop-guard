import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bot,
  Cloud,
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  Moon,
  Sliders,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DropGuardLogo } from './Logo';
import { useApp } from '../context/AppContext';
import { SAMPLE_PROFILES } from '../data/mockData';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
  { to: '/assessment', label: 'Support Assessment', icon: ClipboardCheck },
  { to: '/simulator', label: 'What-If Simulator', icon: Sliders },
  { to: '/scholarships', label: 'Scholarships', icon: Award },
  { to: '/mentor', label: 'Saathi AI Mentor', icon: Bot },
  { to: '/admin', label: 'College Analytics', icon: BarChart3 },
  { to: '/impact-optimizer', label: 'Impact Optimizer', icon: Sparkles },
  { to: '/aws-architecture', label: 'Powered by AWS', icon: Cloud },
];

export const AppShell: React.FC = () => {
  const { mode, darkMode, toggleDarkMode, loadSampleProfile, toasts } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F5F9FF] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <DropGuardLogo className="w-8 h-8" />
            <span>DropGuard</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white dark:bg-[#1D4ED8]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-[#F5F9FF] dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Quick Demo Profile
          </div>
          <select
            aria-label="Select demo student profile"
            onChange={(e) => loadSampleProfile(e.target.value)}
            defaultValue={SAMPLE_PROFILES[0].id}
            className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2"
          >
            {SAMPLE_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                mode === 'cloud'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              {mode === 'cloud' ? 'AWS Cloud Mode' : 'Demo Mode (Local Engine)'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
            >
              Landing Page
            </Link>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="px-4 py-3 rounded-xl shadow-lg bg-[#0F172A] text-white text-sm font-medium border border-slate-700"
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
};
