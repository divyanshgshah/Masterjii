export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  created_at: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  image_url?: string | null;
  published?: boolean;
  enrolled?: boolean;
  enrolled_at?: number;
  progress?: number;
  lessonsTotal?: number;
  lessonsCompleted?: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  type: 'video' | 'pdf' | 'notes' | 'resource';
  file_path?: string | null;
  file_url?: string | null;
  content?: string | null;
  sort_order: number;
  duration_seconds?: number | null;
  completed?: boolean;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
  lessons: Lesson[];
}

export interface CourseDetail extends Course {
  modules?: Module[];
}

export interface Payment {
  id: string;
  course_id: string;
  course_title?: string;
  amount: number;
  currency: string;
  status: string;
  created_at: number;
  paid_at?: number | null;
}

export interface AdminStats {
  students: number;
  courses: number;
  enrollments: number;
  revenue: number;
}
