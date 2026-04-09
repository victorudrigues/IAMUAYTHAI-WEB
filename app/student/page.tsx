'use client';

import {
  CalendarDays,
  UserCheck,
  TrendingUp,
  Clock,
  Construction,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAuth } from '@/components/providers/AuthProvider';

function ComingSoonCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="glass rounded-xl p-6 flex flex-col items-center text-center gap-4">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="mt-1 text-xs" style={{ color: '#475569' }}>
          {description}
        </p>
      </div>
      <div
        className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
        style={{
          background: 'rgba(234,179,8,0.12)',
          color: '#fbbf24',
          border: '1px solid rgba(234,179,8,0.25)',
        }}
      >
        <Construction size={12} />
        Em desenvolvimento
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout allowedRoles={['Student', 'Teacher', 'Admin']} title="Área do Aluno">
      <div className="space-y-6">
        {/* Welcome */}
        <GlassCard className="relative overflow-hidden p-0">
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(30,79,160,0.4) 0%, rgba(6,182,212,0.2) 100%)',
            }}
          />
          <div className="relative flex items-center gap-5 p-6">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold"
              style={{ background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)', color: 'white' }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? 'A'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Olá, {user?.name?.split(' ')[0] ?? 'Aluno'}!
              </h2>
              <p className="mt-0.5 text-sm" style={{ color: '#94a3b8' }}>
                Bem-vindo ao sistema IAMUAYTHAI
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Notice */}
        <div
          className="flex items-start gap-3 rounded-xl px-5 py-4"
          style={{
            background: 'rgba(234,179,8,0.08)',
            border: '1px solid rgba(234,179,8,0.2)',
          }}
        >
          <Construction size={18} className="mt-0.5 shrink-0" style={{ color: '#fbbf24' }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: '#fcd34d' }}>
              Área em construção
            </p>
            <p className="mt-0.5 text-xs" style={{ color: '#78716c' }}>
              As funcionalidades da área do aluno estão sendo desenvolvidas pelo backend.
              Em breve você terá acesso completo aos seus dados.
            </p>
          </div>
        </div>

        {/* Coming soon features */}
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest" style={{ color: '#334155' }}>
            Funcionalidades em breve
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ComingSoonCard
              icon={<UserCheck size={24} />}
              title="Meu Check-in"
              description="Registre sua presença nos treinos"
            />
            <ComingSoonCard
              icon={<CalendarDays size={24} />}
              title="Minhas Aulas"
              description="Visualize seu histórico de aulas"
            />
            <ComingSoonCard
              icon={<TrendingUp size={24} />}
              title="Minha Evolução"
              description="Acompanhe sua progressão de faixas"
            />
            <ComingSoonCard
              icon={<Clock size={24} />}
              title="Meus Check-ins"
              description="Histórico completo de presença"
            />
          </div>
        </div>

        {/* Info */}
        <GlassCard className="text-center py-10">
          <p className="text-sm" style={{ color: '#475569' }}>
            Se precisar de assistência, entre em contato com seu professor.
          </p>
        </GlassCard>
      </div>
    </DashboardLayout>
  );
}
