import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/common/ToastContainer';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';

import PublicLayout from './components/layout/PublicLayout';
import CitizenLayout from './components/layout/CitizenLayout';
import AdminLayout from './components/layout/AdminLayout';

import LandingPage from './pages/public/LandingPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import TrackComplaintLookupPage from './pages/public/TrackComplaintLookupPage';
import LegalPage from './pages/public/LegalPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import CitizenDashboard from './pages/citizen/CitizenDashboard';
import MyComplaintsPage from './pages/citizen/MyComplaintsPage';
import ReportIssuePage from './pages/citizen/ReportIssuePage';
import ComplaintDetailsPage from './pages/citizen/ComplaintDetailsPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminComplaintDetailPage from './pages/admin/AdminComplaintDetailPage';
import AdminMapPage from './pages/admin/AdminMapPage';
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <ComplaintProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Website Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/track" element={<TrackComplaintLookupPage />} />
                  <Route
                    path="/track/:id"
                    element={
                      <ComplaintDetailsPage
                        backTo="/track"
                        backLabel="Back to Complaint Tracker"
                      />
                    }
                  />
                  <Route path="/report" element={<ReportIssuePage />} />
                  <Route path="/contact" element={<LegalPage type="contact" />} />
                  <Route path="/privacy" element={<LegalPage type="privacy" />} />
                  <Route path="/terms" element={<LegalPage type="terms" />} />
                </Route>

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Citizen Portal Routes */}
                <Route
                  path="/citizen"
                  element={
                    <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                      <CitizenLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<CitizenDashboard />} />
                  <Route path="complaints" element={<MyComplaintsPage />} />
                  <Route
                    path="report"
                    element={<ReportIssuePage insideCitizenPortal />}
                  />
                  <Route
                    path="complaints/:id"
                    element={
                      <ComplaintDetailsPage
                        backTo="/citizen/complaints"
                        backLabel="Back to My Complaints"
                      />
                    }
                  />
                </Route>

                {/* Municipal Admin Portal Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="complaints" element={<AdminComplaintsPage />} />
                  <Route path="complaints/:id" element={<AdminComplaintDetailPage />} />
                  <Route path="map" element={<AdminMapPage />} />
                  <Route path="departments" element={<AdminDepartmentsPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <ToastContainer />
            </BrowserRouter>
          </ComplaintProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
