'use client';

import { useState, useEffect, useCallback } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { teacherApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { ClassViewModel } from '@/lib/types';

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<ClassViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ dateTime: '', description: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await teacherApi.getMyClasses();
      setClasses(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar turmas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      const iso = new Date(form.dateTime).toISOString();
      await teacherApi.createClass({ dateTime: iso, description: form.description });
      setModal(false);
      setForm({ dateTime: '', description: '' });
      load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao criar turma');
    } finally {
      setFormLoading(false);
    }
  }

  return (
    <DashboardLayout allowedRoles={['Teacher', 'Admin']} title="Minhas Turmas">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Minhas Turmas</h2>
            <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
              {classes.length} turma{classes.length !== 1 ? 's' : ''} cadastrada{classes.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => { setModal(true); setFormError(''); }}
            className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus size={14} /> Nova Turma
          </button>
        </div>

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
        ) : classes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <CalendarDays size={48} style={{ color: '#1e3a5f' }} />
            <p className="text-sm font-medium" style={{ color: '#334155' }}>
              Nenhuma turma criada
            </p>
            <button
              onClick={() => { setModal(true); setFormError(''); }}
              className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Plus size={14} /> Criar primeira turma
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {classes.map((c) => (
              <div key={c.id} className="glass glass-hover rounded-xl p-5 animate-fade-in">
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }}
                  >
                    <CalendarDays size={20} />
                  </div>
                  <span className="text-xs font-semibold" style={{
                    background: 'rgba(255,255,255,0.06)',
                    color: '#64748b',
                    borderRadius: '999px',
                    padding: '2px 10px',
                  }}>
                    #{c.id}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-semibold text-white">
                    {c.description || 'Aula sem descrição'}
                  </p>
                  <p className="mt-1.5 text-xs" style={{ color: '#475569' }}>
                    {formatDateTime(c.dateTime)}
                  </p>
                </div>
                <div className="mt-4 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <div className="mt-3 flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full" style={{ background: '#22c55e' }} />
                  <span className="text-xs" style={{ color: '#475569' }}>Professor #{c.teacherId}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Criar Nova Turma">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
              Data e Hora
            </label>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm((f) => ({ ...f, dateTime: e.target.value }))}
              className="input-glass w-full rounded-lg px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
              Descrição
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Ex: Treino de Muay Thai — Avançado"
              rows={3}
              className="input-glass w-full rounded-lg px-4 py-2.5 text-sm resize-none"
            />
          </div>
          {formError && (
            <div className="rounded-lg px-4 py-3 text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
              {formError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-ghost rounded-xl px-5 py-2 text-sm">Cancelar</button>
            <button type="submit" disabled={formLoading} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
              {formLoading ? <LoadingSpinner size={16} /> : 'Criar Turma'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
