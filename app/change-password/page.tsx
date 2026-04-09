'use client';

import { useState, type FormEvent } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GlassCard } from '@/components/ui/GlassCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { authApi } from '@/lib/api';

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2 text-xs">
      <CheckCircle2
        size={12}
        style={{ color: met ? '#4ade80' : '#334155', transition: 'color 0.2s' }}
      />
      <span style={{ color: met ? '#86efac' : '#475569' }}>{label}</span>
    </li>
  );
}

export default function ChangePasswordPage() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const p = form.newPassword;
  const rules = {
    length: p.length >= 8,
    upper: /[A-Z]/.test(p),
    lower: /[a-z]/.test(p),
    digit: /[0-9]/.test(p),
    special: /[^A-Za-z0-9]/.test(p),
  };
  const criteriaMet = [rules.upper, rules.lower, rules.digit, rules.special].filter(Boolean).length;
  const passwordValid = rules.length && criteriaMet >= 3;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!passwordValid) {
      setError('A nova senha não atende aos requisitos de segurança.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const msg = await authApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      setSuccess(typeof msg === 'string' ? msg : 'Senha alterada com sucesso!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar senha');
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout title="Alterar Senha">
      <div className="mx-auto max-w-md space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">Alterar Senha</h2>
          <p className="mt-0.5 text-xs" style={{ color: '#475569' }}>
            Atualize sua senha de acesso ao sistema
          </p>
        </div>

        <GlassCard>
          <div className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }}
            >
              <KeyRound size={20} />
            </div>
            <p className="text-sm font-medium text-white">Segurança da Conta</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Current password */}
            <PasswordField
              label="Senha Atual"
              value={form.currentPassword}
              show={show.current}
              onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
              onChange={(v) => setForm((f) => ({ ...f, currentPassword: v }))}
              placeholder="••••••••"
              autoComplete="current-password"
            />

            {/* New password */}
            <PasswordField
              label="Nova Senha"
              value={form.newPassword}
              show={show.new}
              onToggle={() => setShow((s) => ({ ...s, new: !s.new }))}
              onChange={(v) => setForm((f) => ({ ...f, newPassword: v }))}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
            />

            {/* Password rules */}
            {form.newPassword && (
              <div
                className="rounded-xl p-4 animate-fade-in"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: '#475569' }}>
                  Requisitos
                </p>
                <ul className="space-y-1.5">
                  <PasswordRule met={rules.length} label="Mínimo 8 caracteres" />
                  <PasswordRule met={rules.upper} label="Letra maiúscula (A-Z)" />
                  <PasswordRule met={rules.lower} label="Letra minúscula (a-z)" />
                  <PasswordRule met={rules.digit} label="Número (0-9)" />
                  <PasswordRule met={rules.special} label="Caractere especial (!@#$...)" />
                </ul>
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs" style={{ color: '#475569' }}>Força</span>
                    <span className="text-xs font-semibold" style={{ color: criteriaMet >= 3 ? '#4ade80' : criteriaMet >= 2 ? '#fbbf24' : '#f87171' }}>
                      {criteriaMet >= 3 && rules.length ? 'Forte' : criteriaMet >= 2 ? 'Média' : 'Fraca'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(criteriaMet / 4) * 100}%`,
                        background: criteriaMet >= 3 ? '#22c55e' : criteriaMet >= 2 ? '#f59e0b' : '#ef4444',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Confirm password */}
            <PasswordField
              label="Confirmar Nova Senha"
              value={form.confirmPassword}
              show={show.confirm}
              onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
              onChange={(v) => setForm((f) => ({ ...f, confirmPassword: v }))}
              placeholder="Repita a nova senha"
              autoComplete="new-password"
            />

            {/* Match indicator */}
            {form.confirmPassword && (
              <p className="text-xs animate-fade-in" style={{
                color: form.newPassword === form.confirmPassword ? '#4ade80' : '#f87171',
              }}>
                {form.newPassword === form.confirmPassword ? '✓ Senhas coincidem' : '✗ Senhas não coincidem'}
              </p>
            )}

            {/* Error / Success */}
            {error && (
              <div className="rounded-lg px-4 py-3 text-sm animate-fade-in"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg px-4 py-3 text-sm animate-fade-in"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }}>
                ✓ {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
            >
              {loading ? <LoadingSpinner size={18} /> : <><KeyRound size={16} /> Alterar Senha</>}
            </button>
          </form>
        </GlassCard>
      </div>
    </DashboardLayout>
  );
}

function PasswordField({
  label,
  value,
  show,
  onToggle,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  show: boolean;
  onToggle: () => void;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="input-glass w-full rounded-lg px-4 py-3 pr-11 text-sm"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
          style={{ color: '#475569' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#94a3b8')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}
