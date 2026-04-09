'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  CalendarDays,
  UserCheck,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CheckinBarChart } from '@/components/charts/CheckinBarChart';
import { teacherApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { StudentViewModel, ClassViewModel } from '@/lib/types';

export default function TeacherDashboard() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentViewModel[]>([]);
  const [classes, setClasses] = useState<ClassViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Class modal
  const [classModal, setClassModal] = useState(false);
  const [classForm, setClassForm] = useState({ dateTime: '', description: '' });
  const [classLoading, setClassLoading] = useState(false);
  const [classError, setClassError] = useState('');

  // Checkin
  const [checkinLoading, setCheckinLoading] = useState<number | null>(null);
  const [checkinSuccess, setCheckinSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, c] = await Promise.all([
        teacherApi.getMyStudents(),
        teacherApi.getMyClasses(),
      ]);
      setStudents(s);
      setClasses(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    setClassLoading(true);
    setClassError('');
    try {
      const iso = new Date(classForm.dateTime).toISOString();
      await teacherApi.createClass({ dateTime: iso, description: classForm.description });
      setClassModal(false);
      setClassForm({ dateTime: '', description: '' });
      load();
    } catch (err) {
      setClassError(err instanceof Error ? err.message : 'Erro ao criar turma');
    } finally {
      setClassLoading(false);
    }
  }

  async function handleCheckin(studentId: number) {
    setCheckinLoading(studentId);
    setCheckinSuccess('');
    try {
      const res = await teacherApi.checkinStudent(studentId);
      setCheckinSuccess(res.message ?? 'Check-in realizado com sucesso!');
      setTimeout(() => setCheckinSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro no check-in');
    } finally {
      setCheckinLoading(null);
    }
  }

  const chartData = students.map((s) => ({
    name: s.name.split(' ')[0],
    checkins: 0,
  }));

  return (
    <DashboardLayout allowedRoles={['Teacher', 'Admin']} title="Área do Professor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Dashboard</h2>
            <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
              Gerencie suas turmas e alunos
            </p>
          </div>
          <button
            onClick={() => { setClassModal(true); setClassError(''); }}
            className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus size={14} /> Nova Turma
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <StatCard title="Turmas" value={classes.length} icon={<CalendarDays size={22} />} color="blue" subtitle="cadastradas" />
          <StatCard title="Alunos" value={students.length} icon={<GraduationCap size={22} />} color="green" subtitle="matriculados" />
          <StatCard title="Check-ins" value="—" icon={<UserCheck size={22} />} color="cyan" subtitle="este mês" />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size={32} />
          </div>
        )}

        {error && (
          <div className="rounded-xl px-5 py-4 text-sm"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
            {error}
          </div>
        )}

        {checkinSuccess && (
          <div className="rounded-xl px-5 py-4 text-sm animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }}>
            ✓ {checkinSuccess}
          </div>
        )}

        {!loading && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Students list */}
            <div className="glass rounded-xl">
              <div className="flex items-center justify-between px-6 py-4"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                  Meus Alunos
                </h3>
                <button
                  onClick={() => router.push('/teacher/students')}
                  className="text-xs transition-colors"
                  style={{ color: '#3b82f6' }}
                >
                  Ver todos
                </button>
              </div>
              {students.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <GraduationCap size={36} style={{ color: '#1e3a5f' }} />
                  <p className="text-sm" style={{ color: '#334155' }}>
                    Nenhum aluno matriculado
                  </p>
                  <p className="text-xs" style={{ color: '#1e3a5f' }}>
                    Crie uma turma e matricule alunos
                  </p>
                </div>
              ) : (
                <ul className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                  {students.slice(0, 6).map((s) => (
                    <li key={s.id} className="flex items-center justify-between px-6 py-3 transition-colors"
                      style={{ cursor: 'default' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = '')}>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                          style={{ background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)', color: 'white' }}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{s.name}</p>
                          <p className="text-xs" style={{ color: '#475569' }}>{s.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCheckin(s.id)}
                          disabled={checkinLoading === s.id}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                          style={{
                            background: 'rgba(34,197,94,0.15)',
                            color: '#4ade80',
                            border: '1px solid rgba(34,197,94,0.3)',
                          }}
                        >
                          {checkinLoading === s.id ? <LoadingSpinner size={12} /> : <UserCheck size={12} />}
                          Check-in
                        </button>
                        <button
                          onClick={() => router.push(`/teacher/students/${s.id}`)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                          style={{ color: '#475569' }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = '#60a5fa')}
                          onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Classes list */}
            <div className="space-y-4">
              <CheckinBarChart data={chartData} title="Alunos por Presença" />

              <div className="glass rounded-xl">
                <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                    Próximas Turmas
                  </h3>
                </div>
                {classes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-3">
                    <CalendarDays size={32} style={{ color: '#1e3a5f' }} />
                    <p className="text-sm" style={{ color: '#334155' }}>Nenhuma turma criada</p>
                  </div>
                ) : (
                  <ul className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                    {classes.slice(0, 4).map((c) => (
                      <li key={c.id} className="px-6 py-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium text-white">{c.description || 'Aula sem descrição'}</p>
                            <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
                              {formatDateTime(c.dateTime)}
                            </p>
                          </div>
                          <span className="text-xs font-semibold" style={{
                            background: 'rgba(59,130,246,0.15)',
                            color: '#93c5fd',
                            border: '1px solid rgba(59,130,246,0.3)',
                            borderRadius: '999px',
                            padding: '2px 10px',
                          }}>
                            #{c.id}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Class Modal */}
      <Modal isOpen={classModal} onClose={() => setClassModal(false)} title="Criar Nova Turma">
        <form onSubmit={handleCreateClass} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
              Data e Hora
            </label>
            <input
              type="datetime-local"
              required
              value={classForm.dateTime}
              onChange={(e) => setClassForm((f) => ({ ...f, dateTime: e.target.value }))}
              className="input-glass w-full rounded-lg px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
              Descrição
            </label>
            <textarea
              value={classForm.description}
              onChange={(e) => setClassForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Ex: Treino de Muay Thai — Iniciantes"
              rows={3}
              className="input-glass w-full rounded-lg px-4 py-2.5 text-sm resize-none"
            />
          </div>
          {classError && (
            <div className="rounded-lg px-4 py-3 text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
              {classError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setClassModal(false)} className="btn-ghost rounded-xl px-5 py-2 text-sm">Cancelar</button>
            <button type="submit" disabled={classLoading} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
              {classLoading ? <LoadingSpinner size={16} /> : 'Criar Turma'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

