import type { UserRole } from '@/lib/types';

interface BadgeProps {
  role: UserRole;
}

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  Admin: { label: 'Admin', className: 'badge-admin' },
  Teacher: { label: 'Professor', className: 'badge-teacher' },
  Student: { label: 'Aluno', className: 'badge-student' },
};

export function RoleBadge({ role }: BadgeProps) {
  const cfg = roleConfig[role];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}

interface StatusBadgeProps {
  active: boolean;
  label?: string;
  inactiveLabel?: string;
}

export function StatusBadge({ active, label = 'Presente', inactiveLabel = 'Ausente' }: StatusBadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={
        active
          ? { background: 'rgba(34,197,94,0.15)', color: '#86efac', border: '1px solid rgba(34,197,94,0.3)' }
          : { background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }
      }
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: active ? '#4ade80' : '#f87171' }}
      />
      {active ? label : inactiveLabel}
    </span>
  );
}
