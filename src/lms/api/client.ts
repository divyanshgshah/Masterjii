import type { User, Course, CourseDetail, Lesson, Payment, AdminStats, Module } from '../types';

const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('lms_token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('lms_token', token);
  else localStorage.removeItem('lms_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
  ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }
  return data as T;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; password: string; phone?: string }) =>
      request<{ token: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: () => request<{ user: User }>('/auth/me'),
    forgotPassword: (email: string) =>
      request<{ message: string; resetUrl?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (token: string, password: string) =>
      request<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      }),
  },
  student: {
    catalog: () => request<{ courses: Course[] }>('/student/catalog'),
    myCourses: () => request<{ courses: Course[] }>('/student/my-courses'),
    course: (id: string) => request<{ course: CourseDetail }>(`/student/courses/${id}`),
    completeLesson: (lessonId: string) =>
      request<{ success: boolean }>(`/student/lessons/${lessonId}/complete`, { method: 'POST' }),
    payments: () => request<{ payments: Payment[] }>('/student/payments'),
  },
  payments: {
    createOrder: (courseId: string) =>
      request<Record<string, unknown>>('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ courseId }),
      }),
    verify: (body: Record<string, unknown>) =>
      request<{ success: boolean }>('/payments/verify', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  admin: {
    stats: () => request<AdminStats>('/admin/stats'),
    students: (q?: string) =>
      request<{ students: User[] }>(`/admin/students${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    deleteStudent: (id: string) =>
      request<{ success: boolean }>(`/admin/students/${id}`, { method: 'DELETE' }),
    patchStudent: (id: string, body: Partial<User>) =>
      request<{ student: User }>(`/admin/students/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    courses: () => request<{ courses: Course[] }>('/admin/courses'),
    createCourse: (body: Partial<Course>) =>
      request<{ course: Course }>('/admin/courses', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    patchCourse: (id: string, body: Partial<Course>) =>
      request<{ course: Course }>(`/admin/courses/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    deleteCourse: (id: string) =>
      request<{ success: boolean }>(`/admin/courses/${id}`, { method: 'DELETE' }),
    courseFull: (id: string) =>
      request<{ course: CourseDetail }>(`/admin/courses/${id}/full`),
    createModule: (courseId: string, body: { title: string; sort_order?: number }) =>
      request<{ module: Module }>(`/admin/courses/${courseId}/modules`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    deleteModule: (id: string) =>
      request<{ success: boolean }>(`/admin/modules/${id}`, { method: 'DELETE' }),
    createLesson: (moduleId: string, form: FormData) =>
      request<{ lesson: Lesson }>(`/admin/modules/${moduleId}/lessons`, {
        method: 'POST',
        body: form,
      }),
    deleteLesson: (id: string) =>
      request<{ success: boolean }>(`/admin/lessons/${id}`, { method: 'DELETE' }),
    payments: () => request<{ payments: Payment[] }>('/admin/payments'),
    enrollments: () =>
      request<{ enrollments: Array<Record<string, unknown>> }>('/admin/enrollments'),
  },
};
