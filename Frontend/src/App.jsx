import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage      from './pages/DashboardPage';
import DocumentsPage      from './pages/DocumentsPage';
import DocumentDetailsPage from './pages/DocumentDetailsPage';
import FlashcardsPage     from './pages/FlashcardsPage';
import QuizTakePage       from './pages/quiz/QuizTakePage';
import QuizResultPage     from './pages/quiz/QuizResultPage';
import ProfilePage        from './pages/ProfilePage';
import Layout             from './components/common/Layout';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

// Guest Route — يمنع المسجّلين من الوصول لصفحات Auth
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

      {/* Protected Routes داخل Layout */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"          element={<DashboardPage />} />
        <Route path="documents"          element={<DocumentsPage />} />
        <Route path="documents/:id"      element={<DocumentDetailsPage />} />
        <Route path="flashcards"         element={<FlashcardsPage />} />
        <Route path="quiz/:id"           element={<QuizTakePage />} />
        <Route path="quiz/:id/results"   element={<QuizResultPage />} />
        <Route path="profile"            element={<ProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
