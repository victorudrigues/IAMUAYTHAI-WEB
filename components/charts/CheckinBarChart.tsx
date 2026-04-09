'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface CheckinBarChartProps {
  data: { name: string; checkins: number }[];
  title?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="glass rounded-lg px-4 py-3"
      style={{ border: '1px solid rgba(59,130,246,0.3)' }}
    >
      <p className="mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
        {label}
      </p>
      <p className="text-base font-bold" style={{ color: '#60a5fa' }}>
        {payload[0].value} check-ins
      </p>
    </div>
  );
}

export function CheckinBarChart({ data, title = 'Check-ins por Aluno' }: CheckinBarChartProps) {
  return (
    <div className="glass rounded-xl p-6">
      <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
        {title}
      </h3>
      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center" style={{ color: '#475569' }}>
          <p className="text-sm">Nenhum dado disponível</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#475569', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59,130,246,0.08)' }} />
            <Bar
              dataKey="checkins"
              fill="url(#barGradient)"
              radius={[4, 4, 0, 0]}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e4fa0" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
