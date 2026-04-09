'use client';

import { useRouter } from 'next/navigation';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh grid-overlay">
      <div className="glass rounded-2xl p-12 text-center max-w-sm w-full animate-fade-in"
        style={{ border: '1px solid rgba(59,130,246,0.15)' }}>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>
          <AlertTriangle size={30} />
        </div>
        <h1 className="text-2xl font-bold gradient-text">404</h1>
        <p className="mt-2 text-sm" style={{ color: '#475569' }}>
          Página não encontrada
        </p>
        <button
          onClick={() => router.push('/')}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
        >
          <Home size={16} /> Ir para o início
        </button>
      </div>
    </div>
  );
}
