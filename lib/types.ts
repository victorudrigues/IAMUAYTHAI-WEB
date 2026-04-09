export type UserRole = 'Admin' | 'Teacher' | 'Student';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface CreateTeacherRequest {
  name: string;
  email: string;
  password: string;
}

export interface CreateStudentRequest {
  name: string;
  email: string;
  password: string;
  birthDate: string;
}

export interface CreateClassRequest {
  dateTime: string;
  description: string;
}

export interface UserInfo {
  id: number;
  name: string;
  email: string;
  profile: UserRole;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: UserInfo;
}

export interface UserViewModel {
  id: number;
  name: string;
  email: string;
  profile: UserRole;
}

export interface TeacherViewModel {
  id: number;
  name: string;
  email: string;
}

export interface StudentViewModel {
  id: number;
  name: string;
  email: string;
  birthDate: string;
}

export interface ClassViewModel {
  id: number;
  teacherId: number;
  dateTime: string;
  description: string;
}

export interface CheckinViewModel {
  id: number;
  studentId: number;
  dateTime: string;
}

export interface CheckinResultViewModel {
  message: string;
  studentId: number;
  teacherId: number;
  timestamp: string;
}

export interface EvolutionViewModel {
  id: number;
  studentId: number;
  currentLevel: string;
  nextLevel: string;
  nextKruangExpectedDate: string;
  eligibleForNextLevel: boolean;
}

export interface StudentClassViewModel {
  id: number;
  classId: number;
  class: ClassViewModel;
  wasPresent: boolean;
  justification: string | null;
}

export interface StudentDetailViewModel {
  id: number;
  name: string;
  email: string;
  birthDate: string;
  checkins: CheckinViewModel[];
  currentEvolution: EvolutionViewModel | null;
  studentClasses: StudentClassViewModel[];
}

export interface ApiErrorViewModel {
  message: string;
  details: string | null;
}

export interface MessageResultViewModel {
  message: string;
}

export interface AuthSession {
  token: string;
  expiresAt: string;
  user: UserInfo;
}
