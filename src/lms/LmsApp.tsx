import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LmsLayout from './components/LmsLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import StudentDashboardPage from './pages/student/DashboardPage';
import CatalogPage from './pages/student/CatalogPage';
import CoursePage from './pages/student/CoursePage';
import LessonPage from './pages/student/LessonPage';
import CheckoutPage from './pages/student/CheckoutPage';
import AdminOverviewPage from './pages/admin/OverviewPage';
import AdminStudentsPage from './pages/admin/StudentsPage';
import AdminCoursesPage from './pages/admin/CoursesPage';
import AdminCourseEditorPage from './pages/admin/CourseEditorPage';
import AdminPaymentsPage from './pages/admin/PaymentsPage';

export default function LmsApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute role="student" />}>
          <Route element={<LmsLayout variant="student" />}>
            <Route path="dashboard" element={<StudentDashboardPage />} />
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="checkout/:courseId" element={<CheckoutPage />} />
            <Route path="courses/:courseId" element={<CoursePage />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<LessonPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route element={<LmsLayout variant="admin" />}>
            <Route path="admin" element={<AdminOverviewPage />} />
            <Route path="admin/students" element={<AdminStudentsPage />} />
            <Route path="admin/courses" element={<AdminCoursesPage />} />
            <Route path="admin/courses/:courseId" element={<AdminCourseEditorPage />} />
            <Route path="admin/payments" element={<AdminPaymentsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
