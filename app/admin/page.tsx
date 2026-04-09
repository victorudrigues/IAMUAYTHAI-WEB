'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  BookOpen,
  GraduationCap,
  Shield,
  Plus,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/GlassCard';
import { RoleBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { RolesPieChart } from '@/components/charts/RolesPieChart';
import { adminApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { UserViewModel } from '@/lib/types';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserViewModel[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  // Create Teacher modal
  const [teacherModal, setTeacherModal] = useState(false);
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', password: '' });
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [teacherError, setTeacherError] = useState('');

  // Create Student modal
  const [studentModal, setStudentModal] = useState(false);
  const [studentForm, setStudentForm] = useState({ name: '', email: '', password: '', birthDate: '' });
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentError, setStudentError] = useState('');

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<UserViewModel | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // View user
  const [viewUser, setViewUser] = useState<UserViewModel | null>(null);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setError('');
    try {
      const data = await adminApi.getUsers();
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar usuários');
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const admins = users.filter((u) => u.profile === 'Admin').length;
  const teachers = users.filter((u) => u.profile === 'Teacher').length;
  const students = users.filter((u) => u.profile === 'Student').length;

  async function handleCreateTeacher(e: React.FormEvent) {
    e.preventDefault();
    setTeacherLoading(true);
    setTeacherError('');
    try {
      await adminApi.createTeacher({ name: teacherForm.name, email: teacherForm.email, password: teacherForm.password });
      setTeacherModal(false);
      setTeacherForm({ name: '', email: '', password: '' });
      loadUsers();
    } catch (err) {
      setTeacherError(err instanceof Error ? err.message : 'Erro ao criar professor');
    } finally {
      setTeacherLoading(false);
    }
  }

  async function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    setStudentLoading(true);
    setStudentError('');
    try {
      const iso = new Date(studentForm.birthDate).toISOString();
      await adminApi.createStudent({ name: studentForm.name, email: studentForm.email, password: studentForm.password, birthDate: iso });
      setStudentModal(false);
      setStudentForm({ name: '', email: '', password: '', birthDate: '' });
      loadUsers();
    } catch (err) {
      setStudentError(err instanceof Error ? err.message : 'Erro ao criar aluno');
    } finally {
      setStudentLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await adminApi.deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir usuário');
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <DashboardLayout allowedRoles={['Admin']} title="Administração">
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Dashboard</h2>
            <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
              Visão geral do sistema
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setTeacherModal(true); setTeacherError(''); }}
              className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus size={14} /> Professor
            </button>
            <button
              onClick={() => { setStudentModal(true); setStudentError(''); }}
              className="btn-ghost flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus size={14} /> Aluno
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard title="Total" value={users.length} icon={<Users size={22} />} color="blue" subtitle="usuários" />
          <StatCard title="Admins" value={admins} icon={<Shield size={22} />} color="red" subtitle="administradores" />
          <StatCard title="Professores" value={teachers} icon={<BookOpen size={22} />} color="cyan" subtitle="docentes" />
          <StatCard title="Alunos" value={students} icon={<GraduationCap size={22} />} color="green" subtitle="matriculados" />
        </div>

        {/* Charts + Table */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <RolesPieChart admins={admins} teachers={teachers} students={students} />
          </div>

          {/* Users table */}
          <div className="glass rounded-xl lg:col-span-2">
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Todos os Usuários
              </h3>
              {loadingUsers && <LoadingSpinner size={16} />}
            </div>

            {error && (
              <div className="mx-6 mt-4 rounded-lg px-4 py-3 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
                {error}
                <button className="ml-2 underline" onClick={loadUsers}>Tentar novamente</button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="table-glass w-full">
                <thead>
                  <tr>
                    <th className="text-left">ID</th>
                    <th className="text-left">Nome</th>
                    <th className="text-left">E-mail</th>
                    <th className="text-left">Perfil</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="text-xs" style={{ color: '#475569' }}>#{u.id}</td>
                      <td className="font-medium text-white">{u.name}</td>
                      <td style={{ color: '#94a3b8' }}>{u.email}</td>
                      <td><RoleBadge role={u.profile} /></td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewUser(u)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                            style={{ color: '#64748b' }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = '#60a5fa')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
                            title="Ver detalhes"
                          >
                            <Eye size={14} />
                          </button>
                          {u.profile !== 'Admin' && (
                            <button
                              onClick={() => setDeleteTarget(u)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                              style={{ color: '#64748b' }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
                              onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
                              title="Excluir"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loadingUsers && users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm" style={{ color: '#334155' }}>
                        Nenhum usuário encontrado
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create Teacher Modal */}
      <Modal isOpen={teacherModal} onClose={() => setTeacherModal(false)} title="Criar Professor">
        <form onSubmit={handleCreateTeacher} className="space-y-4">
          <FormField label="Nome" value={teacherForm.name} onChange={(v) => setTeacherForm((f) => ({ ...f, name: v }))} placeholder="Nome completo" required />
          <FormField label="E-mail" type="email" value={teacherForm.email} onChange={(v) => setTeacherForm((f) => ({ ...f, email: v }))} placeholder="email@academia.com" required />
          <FormField label="Senha" type="password" value={teacherForm.password} onChange={(v) => setTeacherForm((f) => ({ ...f, password: v }))} placeholder="Mínimo 6 caracteres" required minLength={6} />
          {teacherError && <ErrorBox message={teacherError} />}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setTeacherModal(false)} className="btn-ghost rounded-xl px-5 py-2 text-sm">Cancelar</button>
            <button type="submit" disabled={teacherLoading} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
              {teacherLoading ? <LoadingSpinner size={16} /> : 'Criar Professor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Student Modal */}
      <Modal isOpen={studentModal} onClose={() => setStudentModal(false)} title="Criar Aluno">
        <form onSubmit={handleCreateStudent} className="space-y-4">
          <FormField label="Nome" value={studentForm.name} onChange={(v) => setStudentForm((f) => ({ ...f, name: v }))} placeholder="Nome completo" required />
          <FormField label="E-mail" type="email" value={studentForm.email} onChange={(v) => setStudentForm((f) => ({ ...f, email: v }))} placeholder="aluno@email.com" required />
          <FormField label="Senha" type="password" value={studentForm.password} onChange={(v) => setStudentForm((f) => ({ ...f, password: v }))} placeholder="Mínimo 6 caracteres" required minLength={6} />
          <FormField label="Data de Nascimento" type="date" value={studentForm.birthDate} onChange={(v) => setStudentForm((f) => ({ ...f, birthDate: v }))} required />
          {studentError && <ErrorBox message={studentError} />}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setStudentModal(false)} className="btn-ghost rounded-xl px-5 py-2 text-sm">Cancelar</button>
            <button type="submit" disabled={studentLoading} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
              {studentLoading ? <LoadingSpinner size={16} /> : 'Criar Aluno'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirmar Exclusão">
        <div className="space-y-4">
          <p className="text-sm" style={{ color: '#94a3b8' }}>
            Tem certeza que deseja excluir{' '}
            <span className="font-semibold text-white">{deleteTarget?.name}</span>?
            <br />
            Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setDeleteTarget(null)} className="btn-ghost rounded-xl px-5 py-2 text-sm">Cancelar</button>
            <button onClick={handleDelete} disabled={deleteLoading} className="btn-danger flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
              {deleteLoading ? <LoadingSpinner size={16} /> : <><Trash2 size={14} /> Excluir</>}
            </button>
          </div>
        </div>
      </Modal>

      {/* View User Modal */}
      <Modal isOpen={!!viewUser} onClose={() => setViewUser(null)} title="Detalhes do Usuário">
        {viewUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold"
                style={{ background: 'linear-gradient(135deg,#1e4fa0,#06b6d4)', color: 'white' }}>
                {viewUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-base font-semibold text-white">{viewUser.name}</p>
                <p className="text-sm" style={{ color: '#64748b' }}>{viewUser.email}</p>
              </div>
            </div>
            <div className="rounded-xl p-4 space-y-2" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <InfoRow label="ID" value={`#${viewUser.id}`} />
              <InfoRow label="Perfil" value={<RoleBadge role={viewUser.profile} />} />
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setViewUser(null)} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold">
                <X size={14} /> Fechar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function FormField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        className="input-glass w-full rounded-lg px-4 py-2.5 text-sm"
      />
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-lg px-4 py-3 text-sm"
      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
      {message}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider" style={{ color: '#475569' }}>{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
