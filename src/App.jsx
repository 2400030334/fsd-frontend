import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import LoginPage    from './pages/common/LoginPage';
import SignupPage   from './pages/common/SignupPage';
import AdminDashboard  from './pages/admin/AdminDashboard';
import CreateFormPage  from './pages/admin/CreateFormPage';
import ManageFormsPage from './pages/admin/ManageFormsPage';
import ReportPage      from './pages/admin/ReportPage';
import FeedbackListPage   from './pages/student/FeedbackListPage';
import SubmitFeedbackPage from './pages/student/SubmitFeedbackPage';
import StudentResultsPage from './pages/student/StudentResultsPage';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
            success: { iconTheme: { primary: '#10b981', secondary: '#1e293b' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
          }}
        />
        <Routes>
          <Route path="/"       element={<RootRedirect />} />
          <Route path="/login"  element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Admin */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin"><Layout><AdminDashboard /></Layout></ProtectedRoute>
          } />
          <Route path="/admin/forms" element={
            <ProtectedRoute role="admin"><Layout><ManageFormsPage /></Layout></ProtectedRoute>
          } />
          <Route path="/admin/create" element={
            <ProtectedRoute role="admin"><Layout><CreateFormPage /></Layout></ProtectedRoute>
          } />
          <Route path="/admin/reports/:id" element={
            <ProtectedRoute role="admin"><Layout><ReportPage /></Layout></ProtectedRoute>
          } />

          {/* Student */}
          <Route path="/student" element={
            <ProtectedRoute role="student"><Layout><FeedbackListPage /></Layout></ProtectedRoute>
          } />
          <Route path="/student/submit/:id" element={
            <ProtectedRoute role="student"><Layout><SubmitFeedbackPage /></Layout></ProtectedRoute>
          } />
          <Route path="/student/results" element={
            <ProtectedRoute role="student"><Layout><StudentResultsPage /></Layout></ProtectedRoute>
          } />
          <Route path="/student/results/:id" element={
            <ProtectedRoute role="student"><Layout><StudentResultsPage /></Layout></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
