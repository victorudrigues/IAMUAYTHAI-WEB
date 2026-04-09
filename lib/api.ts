import type {
  LoginResponse,
  UserViewModel,
  TeacherViewModel,
  StudentViewModel,
  ClassViewModel,
  CheckinResultViewModel,
  StudentDetailViewModel,
  MessageResultViewModel,
  LoginRequest,
  ChangePasswordRequest,
  CreateTeacherRequest,
  CreateStudentRequest,
  CreateClassRequest,
} from './types';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost/api';

// ── Erro tipado ───────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: string | null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ── Sessão ────────────────────────────────────────────────────────────────────

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth-token');
}

function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth-token');
  localStorage.removeItem('auth-session');
  document.cookie = 'auth-role=; path=/; max-age=0';
}

// ── Cliente base ──────────────────────────────────────────────────────────────

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  authenticated?: boolean;
  queryParams?: Record<string, string>;
}

async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, authenticated = true, queryParams } = options;

  let url = `${API_BASE}${path}`;
  if (queryParams) {
    url = `${url}?${new URLSearchParams(queryParams).toString()}`;
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authenticated) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    clearStoredSession();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('session:expired'));
    }
    throw new ApiError(401, 'Sessão expirada. Faça login novamente.');
  }

  if (response.status === 403) {
    throw new ApiError(403, 'Você não tem permissão para esta ação.');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    if (isJson) {
      const err = await response.json();
      throw new ApiError(response.status, err.message ?? `Erro ${response.status}`, err.details ?? null);
    }
    throw new ApiError(response.status, await response.text());
  }

  if (isJson) {
    return response.json() as Promise<T>;
  }

  return response.text() as unknown as T;
}

// ── AUTH ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (data: LoginRequest) =>
    apiRequest<LoginResponse>('/Auth/login', {
      method: 'POST',
      body: data,
      authenticated: false,
    }),

  logout: () =>
    apiRequest<string>('/Auth/logout', { method: 'POST' }),

  changePassword: (data: ChangePasswordRequest) =>
    apiRequest<string>('/Auth/change-password', {
      method: 'POST',
      body: data,
    }),
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────

export const adminApi = {
  getUsers: () =>
    apiRequest<UserViewModel[]>('/Admin/users'),

  getUserById: (id: number) =>
    apiRequest<UserViewModel>(`/Admin/users/${id}`),

  deleteUser: (id: number) =>
    apiRequest<MessageResultViewModel>(`/Admin/users/${id}`, { method: 'DELETE' }),

  createTeacher: (data: CreateTeacherRequest) =>
    apiRequest<TeacherViewModel>('/Admin/teachers', {
      method: 'POST',
      body: data,
    }),

  createStudent: (data: CreateStudentRequest) =>
    apiRequest<StudentViewModel>('/Admin/students', {
      method: 'POST',
      body: data,
    }),
};

// ── TEACHER ───────────────────────────────────────────────────────────────────

export const teacherApi = {
  getProfile: () =>
    apiRequest<UserViewModel>('/Teacher/profile'),

  getMyClasses: () =>
    apiRequest<ClassViewModel[]>('/Teacher/my-classes'),

  createClass: (data: CreateClassRequest) =>
    apiRequest<ClassViewModel>('/Teacher/classes', {
      method: 'POST',
      body: data,
    }),

  getMyStudents: () =>
    apiRequest<StudentViewModel[]>('/Teacher/my-students'),

  getStudentDetail: (studentId: number) =>
    apiRequest<StudentDetailViewModel>(`/Teacher/my-students/${studentId}`),

  checkinStudent: (studentId: number) =>
    apiRequest<CheckinResultViewModel>(`/Teacher/checkin/${studentId}`, {
      method: 'POST',
    }),
};

// ── STUDENT ───────────────────────────────────────────────────────────────────
// ⚠️ Endpoints existem mas a lógica de negócio ainda não está implementada no
// backend. Retornam mensagem de texto estático.

export const studentApi = {
  selfCheckin: () =>
    apiRequest<{ message: string }>('/Student/checkin', { method: 'POST' }),

  getMyClasses: (studentId?: number) =>
    apiRequest<{ message: string }>('/Student/my-classes', {
      queryParams: studentId !== undefined ? { studentId: String(studentId) } : undefined,
    }),

  getMyEvolution: (studentId?: number) =>
    apiRequest<{ message: string }>('/Student/my-evolution', {
      queryParams: studentId !== undefined ? { studentId: String(studentId) } : undefined,
    }),

  getMyCheckins: (studentId?: number) =>
    apiRequest<{ message: string }>('/Student/my-checkins', {
      queryParams: studentId !== undefined ? { studentId: String(studentId) } : undefined,
    }),
};
