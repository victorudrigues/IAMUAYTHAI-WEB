'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UserCheck,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GlassCard, StatCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CheckinBarChart } from '@/components/charts/CheckinBarChart';
import { teacherApi } from '@/lib/api';
import { formatDate, formatDateTime } from '@/lib/utils';
import type { StudentDetailViewModel } from '@/lib/types';

interface Props {
  params: Promise<{ id: string }>;
}

export default function StudentDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [student, setStudent] = useState<StudentDetailViewModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinMsg, setCheckinMsg] = useState('');

  useEffect(() => {
    const studentId = parseInt(id, 10);
    if (isNaN(studentId)) { setError('ID inválido'); setLoading(false); return; }

    teacherApi
      .getStudentDetail(studentId)
      .then(setStudent)
      .catch((e) => setError(e instanceof Error ? e.message : 'Erro ao carregar aluno'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCheckin() {
    if (!student) return;
    setCheckinLoading(true);
    setCheckinMsg('');
    try {
      const res = await teacherApi.checkinStudent(student.id);
      setCheckinMsg(res.message ?? 'Check-in realizado!');
      const updated = await teacherApi.getStudentDetail(student.id);
      setStudent(updated);
      setTimeout(() => setCheckinMsg(''), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro no check-in');
    } finally {
      setCheckinLoading(false);
    }
  }

  const checkinChartData = (() => {
    if (!student) return [];
    const last6: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('pt-BR', { month: 'short' });
      last6[key] = 0;
    }
    student.checkins.forEach((c) => {
      const d = new Date(c.dateTime);
      const key = d.toLocaleString('pt-BR', { month: 'short' });
      if (key in last6) last6[key]++;
    });
    return Object.entries(last6).map(([name, checkins]) => ({ name, checkins }));
  })();

  return (
    <DashboardLayout allowedRoles={['Teacher', 'Admin']} title="Detalhe do Aluno">
      <div className="space-y-6">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm transition-colors"
          style={{ color: '#475569' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#60a5fa')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
        >
          <ArrowLeft size={16} /> Voltar
        </button>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size={36} />
          </div>
        )}

        {error && (
          <div className="rounded-xl px-5 py-4 text-sm"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
            {error}
          </div>
        )}

        {checkinMsg && (
          <div className="rounded-xl px-5 py-3 text-sm animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }}>
            ✓ {checkinMsg}
          </div>
        )}

        {student && (
          <>
            {/* Profile header */}
            <GlassCard className="p-0 overflow-hidden">
              <div className="h-20 w-full"
                style={{ background: 'linear-gradient(135deg, rgba(30,79,160,0.5) 0%, rgba(6,182,212,0.3) 100%)' }}
              />
              <div className="px-6 pb-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between -mt-8">
                  <div className="flex items-end gap-4">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold shrink-0"
                      style={{
                        background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)',
                        color: 'white',
                        outline: '4px solid #03080f',
                      }}
                    >
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="pb-1">
                      <h2 className="text-lg font-bold text-white">{student.name}</h2>
                      <p className="text-sm" style={{ color: '#64748b' }}>{student.email}</p>
                      <p className="mt-0.5 text-xs" style={{ color: '#334155' }}>
                        Nascimento: {formatDate(student.birthDate)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCheckin}
                    disabled={checkinLoading}
                    className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                    style={{
                      background: 'rgba(34,197,94,0.15)',
                      color: '#4ade80',
                      border: '1px solid rgba(34,197,94,0.3)',
                    }}
                  >
                    {checkinLoading ? <LoadingSpinner size={16} /> : <UserCheck size={16} />}
                    Realizar Check-in
                  </button>
                </div>
              </div>
            </GlassCard>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                title="Total Check-ins"
                value={student.checkins.length}
                icon={<UserCheck size={22} />}
                color="green"
              />
              <StatCard
                title="Turmas"
                value={student.studentClasses.length}
                icon={<CalendarDays size={22} />}
                color="blue"
              />
              <StatCard
                title="Presenças"
                value={student.studentClasses.filter((sc) => sc.wasPresent).length}
                icon={<CheckCircle2 size={22} />}
                color="cyan"
              />
              <StatCard
                title="Faltas"
                value={student.studentClasses.filter((sc) => !sc.wasPresent).length}
                icon={<XCircle size={22} />}
                color="red"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Evolution */}
              <div className="space-y-4">
                {student.currentEvolution ? (
                  <GlassCard className="space-y-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={16} style={{ color: '#60a5fa' }} />
                      <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                        Evolução
                      </h3>
                    </div>
                    <div className="space-y-3">
                      <EvolutionRow
                        label="Nível Atual"
                        value={student.currentEvolution.currentLevel}
                        color="#60a5fa"
                      />
                      <EvolutionRow
                        label="Próximo Nível"
                        value={student.currentEvolution.nextLevel}
                        color="#22d3ee"
                      />
                      <EvolutionRow
                        label="Data Prevista"
                        value={formatDate(student.currentEvolution.nextKruangExpectedDate)}
                        color="#94a3b8"
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs uppercase tracking-wider" style={{ color: '#475569' }}>
                          Elegível
                        </span>
                        <StatusBadge
                          active={student.currentEvolution.eligibleForNextLevel}
                          label="Sim"
                          inactiveLabel="Não"
                        />
                      </div>
                    </div>
                  </GlassCard>
                ) : (
                  <GlassCard className="flex flex-col items-center justify-center py-8 gap-3">
                    <TrendingUp size={32} style={{ color: '#1e3a5f' }} />
                    <p className="text-sm" style={{ color: '#334155' }}>Sem evolução registrada</p>
                  </GlassCard>
                )}

                {/* Recent checkins */}
                <div className="glass rounded-xl">
                  <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <Clock size={14} style={{ color: '#60a5fa' }} />
                    <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                      Últimos Check-ins
                    </h3>
                  </div>
                  {student.checkins.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-center" style={{ color: '#334155' }}>
                      Nenhum check-in registrado
                    </p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                      {student.checkins.slice(0, 5).map((c) => (
                        <li key={c.id} className="flex items-center gap-3 px-5 py-3">
                          <div
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ background: '#22c55e' }}
                          />
                          <span className="text-xs" style={{ color: '#94a3b8' }}>
                            {formatDateTime(c.dateTime)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Chart + Classes */}
              <div className="space-y-4 lg:col-span-2">
                <CheckinBarChart data={checkinChartData} title="Check-ins por Mês" />

                {/* Student classes */}
                <div className="glass rounded-xl">
                  <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                      Histórico de Turmas
                    </h3>
                  </div>
                  {student.studentClasses.length === 0 ? (
                    <p className="px-6 py-8 text-sm text-center" style={{ color: '#334155' }}>
                      Nenhuma turma registrada
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="table-glass w-full">
                        <thead>
                          <tr>
                            <th className="text-left">Aula</th>
                            <th className="text-left">Data</th>
                            <th className="text-left">Presença</th>
                            <th className="text-left">Justificativa</th>
                          </tr>
                        </thead>
                        <tbody>
                          {student.studentClasses.map((sc) => (
                            <tr key={sc.id}>
                              <td className="font-medium text-white">
                                {sc.class.description || `Aula #${sc.classId}`}
                              </td>
                              <td className="text-xs">{formatDateTime(sc.class.dateTime)}</td>
                              <td>
                                <StatusBadge active={sc.wasPresent} />
                              </td>
                              <td className="text-xs" style={{ color: '#475569' }}>
                                {sc.justification ?? '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function EvolutionRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider" style={{ color: '#475569' }}>
        {label}
      </span>
      <span className="text-sm font-semibold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
