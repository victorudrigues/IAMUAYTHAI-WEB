import type { AuthSession, UserRole } from './types';

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('auth-token');
}

export function hasRole(role: UserRole): boolean {
  const session = getSession();
  return session?.user.profile === role;
}

export function saveSession(session: AuthSession): void {
  localStorage.setItem('auth-token', session.token);
  localStorage.setItem('auth-session', JSON.stringify(session));
  const maxAge = Math.floor(
    (new Date(session.expiresAt).getTime() - Date.now()) / 1000
  );
  document.cookie = `auth-role=${session.user.profile}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearSession(): void {
  localStorage.removeItem('auth-token');
  localStorage.removeItem('auth-session');
  document.cookie = 'auth-role=; path=/; max-age=0';
}

export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('auth-session');
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    if (new Date(session.expiresAt) <= new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(isoString));
}

export function formatDateTime(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString));
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    Admin: 'Administrador',
    Teacher: 'Professor',
    Student: 'Aluno',
  };
  return labels[role] ?? role;
}

export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    Admin: 'badge-admin',
    Teacher: 'badge-teacher',
    Student: 'badge-student',
  };
  return colors[role] ?? 'badge-default';
}
