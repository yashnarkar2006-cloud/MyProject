import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { useTheme } from './context/ThemeContext';
import ProtectedRoute, { PublicOnlyRoute } from './components/common/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import TasksPage from './pages/TasksPage';
import DashboardPage from './pages/DashboardPage';
import NotificationsPage from './pages/NotificationsPage';
import ComingSoonPage from './pages/ComingSoonPage';
import NotFoundPage from './pages/NotFoundPage';

const soon = (title, phase, description) => (
  <ComingSoonPage title={title} phase={phase} description={description} />
);

export default function App() {
  const { theme } = useTheme();

  return (
    <>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="my-tasks" element={<TasksPage mode="mine" />} />
            <Route path="tasks" element={<TasksPage mode="all" />} />
            <Route path="assigned" element={<TasksPage mode="assigned" />} />
            <Route path="calendar" element={soon('Calendar', 'Phase 3', 'Monthly and weekly views with priority colours.')} />
            <Route path="team" element={soon('Team Members', 'Phase 3', 'Member workloads and admin member management.')} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={soon('Settings', 'Phase 3', 'Profile, reminder defaults and browser notification permission.')} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} theme={theme === 'dark' ? 'dark' : 'light'} />
    </>
  );
}
