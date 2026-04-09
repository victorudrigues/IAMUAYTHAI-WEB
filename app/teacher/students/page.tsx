'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, UserCheck, ChevronRight, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { teacherApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { StudentViewModel } from '@/lib/types';

export default function TeacherStudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [checkinLoading, setCheckinLoading] = useState<number | null>(null);
  const [checkinMsg, setCheckinMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await teacherApi.getMyStudents();
      setStudents(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar alunos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCheckin(studentId: number) {
    setCheckinLoading(studentId);
    setCheckinMsg('');
    try {
      const res = await teacherApi.checkinStudent(studentId);
      setCheckinMsg(res.message ?? 'Check-in realizado!');
      setTimeout(() => setCheckinMsg(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro no check-in');
    } finally {
      setCheckinLoading(null);
    }
  }

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout allowedRoles={['Teacher', 'Admin']} title="Meus Alunos">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">Meus Alunos</h2>
          <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
            {students.length} aluno{students.length !== 1 ? 's' : ''} matriculado{students.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar aluno..."
            className="input-glass w-full rounded-xl py-2.5 pl-9 pr-4 text-sm"
          />
        </div>

        {checkinMsg && (
          <div className="rounded-xl px-5 py-3 text-sm animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }}>
            ✓ {checkinMsg}
          </div>
        )}

        {error && (
          <div className="rounded-xl px-5 py-3 text-sm"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size={32} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <GraduationCap size={48} style={{ color: '#1e3a5f' }} />
            <p className="text-sm font-medium" style={{ color: '#334155' }}>
              {search ? 'Nenhum aluno encontrado' : 'Você não tem alunos matriculados'}
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="glass glass-hover rounded-xl p-5 animate-fade-in"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold"
                      style={{ background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)', color: 'white' }}
                    >
                      {s.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{s.name}</p>
                      <p className="text-xs" style={{ color: '#475569' }}>{s.email}</p>
                      <p className="mt-0.5 text-xs" style={{ color: '#334155' }}>
                        Nasc: {formatDate(s.birthDate)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => handleCheckin(s.id)}
                    disabled={checkinLoading === s.id}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors"
                    style={{
                      background: 'rgba(34,197,94,0.15)',
                      color: '#4ade80',
                      border: '1px solid rgba(34,197,94,0.3)',
                    }}
                  >
                    {checkinLoading === s.id ? <LoadingSpinner size={12} /> : <UserCheck size={13} />}
                    Check-in
                  </button>
                  <button
                    onClick={() => router.push(`/teacher/students/${s.id}`)}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                    style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)' }}
                  >
                    Detalhes <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
