import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { homePathFor } from './auth/homePath';
import RequireRole from './auth/RequireRole';
import Loader from './components/ui/Loader';
import AppLayout from './layout/AppLayout';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

// Pages load on demand, so phones download only what they open (the charts are big)
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const LeadConvertPage = lazy(() => import('./pages/admin/LeadConvertPage'));
const LeadListPage = lazy(() => import('./pages/admin/LeadListPage'));
const TrainerCreatePage = lazy(() => import('./pages/admin/TrainerCreatePage'));
const TrainerDetailPage = lazy(() => import('./pages/admin/TrainerDetailPage'));
const TrainerListPage = lazy(() => import('./pages/admin/TrainerListPage'));
const MyProfilePage = lazy(() => import('./pages/trainer/MyProfilePage'));

function HomeRedirect() {
  const { user, checking } = useAuth();
  if (checking) return <Loader fullPage />;
  return <Navigate to={homePathFor(user)} replace />;
}

export default function App() {
  return (
    <Suspense fallback={<Loader fullPage />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<RequireRole role="admin" />}>
          <Route element={<AppLayout />}>
            <Route path="/admin/dashboard" element={<DashboardPage />} />
            <Route path="/admin/trainers" element={<TrainerListPage />} />
            <Route path="/admin/trainers/new" element={<TrainerCreatePage />} />
            <Route path="/admin/trainers/:trainerId" element={<TrainerDetailPage />} />
            <Route path="/admin/leads" element={<LeadListPage />} />
            <Route path="/admin/leads/:leadId/convert" element={<LeadConvertPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="trainer" />}>
          <Route element={<AppLayout />}>
            <Route path="/my-profile" element={<MyProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
