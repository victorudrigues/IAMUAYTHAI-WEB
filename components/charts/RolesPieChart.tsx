'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface RolesPieChartProps {
  admins: number;
  teachers: number;
  students: number;
}

const COLORS = ['#ef4444', '#3b82f6', '#22c55e'];
const LABELS = ['Admins', 'Professores', 'Alunos'];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="glass rounded-lg px-4 py-3"
      style={{ border: '1px solid rgba(255,255,255,0.1)' }}
    >
      <p className="text-sm font-semibold" style={{ color: payload[0].payload.fill }}>
        {payload[0].name}
      </p>
      <p className="text-lg font-bold text-white">{payload[0].value}</p>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomLegend({ payload }: any) {
  return (
    <ul className="flex justify-center gap-5 mt-4">
      {payload.map((entry: { color: string; value: string }, index: number) => (
        <li key={index} className="flex items-center gap-2 text-xs" style={{ color: '#94a3b8' }}>
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: entry.color }}
          />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

export function RolesPieChart({ admins, teachers, students }: RolesPieChartProps) {
  const data = [
    { name: LABELS[0], value: admins },
    { name: LABELS[1], value: teachers },
    { name: LABELS[2], value: students },
  ].filter((d) => d.value > 0);

  return (
    <div className="glass rounded-xl p-6">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
        Distribuição de Usuários
      </h3>
      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center" style={{ color: '#475569' }}>
          <p className="text-sm">Nenhum usuário cadastrado</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
