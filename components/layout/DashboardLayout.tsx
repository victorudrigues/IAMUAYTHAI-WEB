'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useAuth } from '@/components/providers/AuthProvider';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import type { UserRole } from '@/lib/types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  title?: string;
}

export function DashboardLayout({ children, allowedRoles, title }: DashboardLayoutProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.profile)) {
      if (user.profile === 'Admin') router.replace('/admin');
      else if (user.profile === 'Teacher') router.replace('/teacher');
      else router.replace('/student');
    }
  }, [user, isLoading, router, allowedRoles]);

  if (isLoading || !user) return <PageLoader />;
  if (allowedRoles && !allowedRoles.includes(user.profile)) return <PageLoader />;

  return (
    <div className="flex h-screen overflow-hidden bg-mesh grid-overlay">
      {/* Sidebar desktop */}
      <aside
        className="hidden w-64 shrink-0 overflow-y-auto lg:flex flex-col"
        style={{ background: 'rgba(5,13,26,0.85)', backdropFilter: 'blur(20px)' }}
      >
        <Sidebar />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(3,8,15,0.8)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'rgba(5,13,26,0.98)', backdropFilter: 'blur(20px)' }}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header
          className="flex h-14 shrink-0 items-center justify-between px-4 lg:px-6"
          style={{
            background: 'rgba(5,13,26,0.7)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              className="flex h-8 w-8 items-center justify-center rounded-lg lg:hidden"
              style={{ color: '#64748b' }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            {title && (
              <h1 className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
                {title}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ background: '#22c55e' }}
              title="Online"
            />
            <span className="text-xs" style={{ color: '#334155' }}>
              {user.email}
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
