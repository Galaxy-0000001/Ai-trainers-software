import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { homePathFor } from './auth/homePath';
import RequireRole from './auth/RequireRole';
import Loader from './components/ui/Loader';
import AppLayout from './layout/AppLayout';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

// Pages load on demand, so phones download only what they open (the charts are big)
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const LeadConvertPage = lazy(() => import('./pages/admin/LeadConvertPage'));
const LeadListPage = lazy(() => import('./pages/admin/LeadListPage'));
const HospitalLeadListPage = lazy(() => import('./pages/admin/HospitalLeadListPage'));
const TrainerCreatePage = lazy(() => import('./pages/admin/TrainerCreatePage'));
const TrainerDetailPage = lazy(() => import('./pages/admin/TrainerDetailPage'));
const TrainerListPage = lazy(() => import('./pages/admin/TrainerListPage'));
const MyProfilePage = lazy(() => import('./pages/trainer/MyProfilePage'));
const CommissionCalculatorPage = lazy(() => import('./pages/admin/CommissionCalculatorPage'));
const LeadHomePage = lazy(() => import('./pages/lead/LeadHomePage'));
const GreenlightPage = lazy(() => import('./pages/GreenlightPage'));
const ExportDataPage = lazy(() => import('./pages/admin/ExportDataPage'));
const NotesPage = lazy(() => import('./pages/admin/NotesPage'));
const ExpensesPage = lazy(() => import('./pages/admin/ExpensesPage'));
const WhatsappTemplatesPage = lazy(() => import('./pages/admin/WhatsappTemplatesPage'));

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
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

        <Route element={<RequireRole role="admin" />}>
          <Route element={<AppLayout />}>
            <Route path="/admin/dashboard" element={<DashboardPage />} />
            <Route path="/admin/trainers" element={<TrainerListPage />} />
            <Route path="/admin/trainers/new" element={<TrainerCreatePage />} />
            <Route path="/admin/trainers/:trainerId" element={<TrainerDetailPage />} />
            <Route path="/admin/leads" element={<LeadListPage />} />
            <Route path="/admin/hospital-leads" element={<HospitalLeadListPage />} />
            <Route path="/admin/leads/:leadId/convert" element={<LeadConvertPage />} />
            <Route path="/admin/export-data" element={<ExportDataPage />} />
            <Route path="/admin/commission-calculator" element={<CommissionCalculatorPage />} />
            <Route path="/admin/greenlight" element={<GreenlightPage />} />
            <Route path="/admin/notes" element={<NotesPage />} />
            <Route path="/admin/expenses" element={<ExpensesPage />} />
            <Route path="/admin/whatsapp-templates" element={<WhatsappTemplatesPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="trainer" />}>
          <Route element={<AppLayout />}>
            <Route path="/my-profile" element={<MyProfilePage />} />
            <Route path="/greenlight" element={<GreenlightPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="lead" />}>
          <Route element={<AppLayout />}>
            <Route path="/lead/home" element={<LeadHomePage />} />
            <Route path="/lead/greenlight" element={<GreenlightPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
