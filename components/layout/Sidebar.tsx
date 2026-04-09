'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  CalendarDays,
  LogOut,
  KeyRound,
  Shield,
  Dumbbell,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import type { UserRole } from '@/lib/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navByRole: Record<UserRole, NavItem[]> = {
  Admin: [
    { href: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { href: '/admin/users', label: 'Usuários', icon: <Users size={16} /> },
  ],
  Teacher: [
    { href: '/teacher', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { href: '/teacher/classes', label: 'Minhas Turmas', icon: <CalendarDays size={16} /> },
    { href: '/teacher/students', label: 'Meus Alunos', icon: <GraduationCap size={16} /> },
  ],
  Student: [
    { href: '/student', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  ],
};

const roleIcon: Record<UserRole, React.ReactNode> = {
  Admin: <Shield size={18} style={{ color: '#f87171' }} />,
  Teacher: <BookOpen size={18} style={{ color: '#60a5fa' }} />,
  Student: <Dumbbell size={18} style={{ color: '#4ade80' }} />,
};

const roleLabelMap: Record<UserRole, string> = {
  Admin: 'Administrador',
  Teacher: 'Professor',
  Student: 'Aluno',
};

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const role = user?.profile ?? 'Student';
  const navItems = navByRole[role] ?? [];

  const commonItems: NavItem[] = [
    { href: '/change-password', label: 'Alterar Senha', icon: <KeyRound size={16} /> },
  ];

  function isActive(href: string): boolean {
    if (href === '/admin' || href === '/teacher' || href === '/student') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  }

  return (
    <div
      className="flex h-full flex-col"
      style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg animate-pulse-glow"
          style={{ background: 'linear-gradient(135deg,#1e4fa0,#3b82f6)' }}
        >
          <UserCheck size={18} color="white" />
        </div>
        <div>
          <p className="text-sm font-bold" style={{ color: '#e2e8f0' }}>
            IAMUAYTHAI
          </p>
          <p className="text-xs" style={{ color: '#334155' }}>
            Sistema de Gestão
          </p>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4">
        <div
          className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            style={{ background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)', color: 'white' }}
          >
            {user?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold" style={{ color: '#e2e8f0' }}>
              {user?.name ?? 'Usuário'}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              {roleIcon[role]}
              <span className="text-xs" style={{ color: '#475569' }}>
                {roleLabelMap[role]}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-widest" style={{ color: '#334155' }}>
          Menu
        </p>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`sidebar-item${isActive(item.href) ? ' active' : ''}`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}

        <div className="my-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }} />

        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-widest" style={{ color: '#334155' }}>
          Conta
        </p>
        {commonItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`sidebar-item${isActive(item.href) ? ' active' : ''}`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={logout}
          className="sidebar-item w-full text-left"
          style={{ color: '#ef4444' }}
        >
          <LogOut size={16} />
          Sair
        </button>
      </div>
    </div>
  );
}
