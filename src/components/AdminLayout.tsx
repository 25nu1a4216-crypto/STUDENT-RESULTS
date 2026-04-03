'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, BookOpen, LogOut, ChevronLeft, Bell, Settings, Menu, GraduationCap, BarChart3, MessageSquare, TrendingUp, Moon, Sun } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { href: '/student-management', label: 'Students', icon: Users, badge: null },
  { href: '/marks-results-management', label: 'Marks & Results', icon: BookOpen, badge: null },
  { href: '/admin-messages', label: 'Messages', icon: MessageSquare, badge: null },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [pageKey, setPageKey] = useState(pathname);

  useEffect(() => {
    const saved = localStorage.getItem('adminDarkMode');
    if (saved === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Trigger page transition on route change
  useEffect(() => {
    setPageKey(pathname);
  }, [pathname]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('adminDarkMode', String(next));
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:relative z-40 flex flex-col h-full border-r transition-all duration-300 ease-in-out
          ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}
          ${collapsed ? 'w-16' : 'w-60'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className={`flex items-center h-16 px-4 border-b ${darkMode ? 'border-slate-700' : 'border-slate-100'} ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="flex flex-col min-w-0">
            {!collapsed && (
              <>
                <span className={`font-black text-sm tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>NSRIT RESULTS</span>
                <div className="h-0.5 w-14 mt-0.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500" />
              </>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          <div className={`${!collapsed ? 'px-2 mb-2' : ''}`}>
            {!collapsed && <p className={`text-[10px] font-semibold uppercase tracking-widest mb-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Main</p>}
          </div>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={`nav-${item.href}`}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative
                  ${isActive
                    ? darkMode ? 'bg-blue-900/50 text-blue-400' : 'bg-blue-50 text-blue-700' : darkMode ?'text-slate-300 hover:bg-slate-700 hover:text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={18} className={isActive ? (darkMode ? 'text-blue-400' : 'text-blue-600') : (darkMode ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-400 group-hover:text-slate-600')} />
                {!collapsed && <span className="flex-1">{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className="text-[10px] font-semibold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">{item.badge}</span>
                )}
                {collapsed && item.badge && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
                )}
              </Link>
            );
          })}

          <div className={`pt-4 ${!collapsed ? 'px-2' : ''}`}>
            {!collapsed && <p className={`text-[10px] font-semibold uppercase tracking-widest mb-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Reports</p>}
            <Link
              href="/admin-dashboard"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${collapsed ? 'justify-center' : ''} ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50'}`}
              title={collapsed ? 'Analytics' : undefined}
            >
              <BarChart3 size={18} className={darkMode ? 'text-slate-400' : 'text-slate-400'} />
              {!collapsed && <span>Analytics</span>}
            </Link>
            <Link
              href="/performance-trends"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative
                ${pathname === '/performance-trends'
                  ? darkMode ? 'bg-blue-900/50 text-blue-400': 'bg-blue-50 text-blue-700' : darkMode ?'text-slate-300 hover:bg-slate-700 hover:text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
                ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? 'Performance Trends' : undefined}
            >
              <TrendingUp size={18} className={pathname === '/performance-trends' ? (darkMode ? 'text-blue-400' : 'text-blue-600') : (darkMode ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-400 group-hover:text-slate-600')} />
              {!collapsed && <span>Performance Trends</span>}
            </Link>
          </div>
        </nav>

        {/* Bottom */}
        <div className={`border-t p-2 space-y-1 ${darkMode ? 'border-slate-700' : 'border-slate-100'}`}>
          <button
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${collapsed ? 'justify-center' : ''} ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50'}`}
            title={collapsed ? 'Settings' : undefined}
          >
            <Settings size={18} className={darkMode ? 'text-slate-400' : 'text-slate-400'} />
            {!collapsed && <span>Settings</span>}
          </button>
          <Link
            href="/admin-login"
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-all ${collapsed ? 'justify-center' : ''} ${darkMode ? 'hover:bg-red-900/20' : 'hover:bg-red-50'}`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </Link>

          {/* Collapse toggle — desktop only */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`hidden lg:flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all ${collapsed ? 'justify-center' : ''} ${darkMode ? 'text-slate-500 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className={`h-16 border-b flex items-center px-4 lg:px-6 gap-4 shrink-0 transition-colors duration-300 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <button
            onClick={() => setMobileOpen(true)}
            className={`lg:hidden p-2 rounded-lg transition-colors ${darkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-2 text-sm">
            <GraduationCap size={16} className="text-blue-500" />
            <span className={`font-medium ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Academic Year 2024–25</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition-colors ${darkMode ? 'text-amber-400 hover:bg-slate-700 bg-slate-700/50' : 'text-slate-500 hover:bg-slate-100'}`}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button className={`relative p-2 rounded-lg transition-colors ${darkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-100'}`}>
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className={`flex items-center gap-2 pl-2 border-l ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                AD
              </div>
              <div className="hidden sm:block">
                <p className={`text-sm font-medium ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Admin</p>
                <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>admin@school.edu</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content with page transition */}
        <main
          key={pageKey}
          className={`flex-1 overflow-y-auto scrollbar-thin transition-colors duration-300 ${darkMode ? 'bg-slate-900' : ''}`}
          style={{ animation: 'pageEnter 0.3s ease-out forwards' }}
        >
          {children}
        </main>
      </div>

      <style jsx>{`
        @keyframes pageEnter {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}