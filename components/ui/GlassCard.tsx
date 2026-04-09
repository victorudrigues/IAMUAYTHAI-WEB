import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

export function GlassCard({
  children,
  className = '',
  hover = false,
  glow = false,
}: GlassCardProps) {
  const base = 'glass rounded-xl p-6';
  const hoverClass = hover ? ' glass-hover cursor-pointer' : '';
  const glowClass = glow ? ' glow-blue' : '';

  return (
    <div className={`${base}${hoverClass}${glowClass} ${className}`}>
      {children}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'blue' | 'cyan' | 'green' | 'red' | 'purple';
}

const colorMap = {
  blue: { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)', icon: '#60a5fa' },
  cyan: { bg: 'rgba(6,182,212,0.15)', border: 'rgba(6,182,212,0.3)', icon: '#22d3ee' },
  green: { bg: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.3)', icon: '#4ade80' },
  red: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)', icon: '#f87171' },
  purple: { bg: 'rgba(168,85,247,0.15)', border: 'rgba(168,85,247,0.3)', icon: '#c084fc' },
};

export function StatCard({
  title,
  value,
  icon,
  subtitle,
  color = 'blue',
}: StatCardProps) {
  const c = colorMap[color];
  return (
    <div
      className="glass glass-hover rounded-xl p-5 animate-fade-in"
      style={{ borderColor: c.border }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#64748b' }}>
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs" style={{ color: '#475569' }}>
              {subtitle}
            </p>
          )}
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-lg"
          style={{ background: c.bg, color: c.icon }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
