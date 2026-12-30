import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardLayout } from './components/DashboardLayout';
import { DashboardOverview } from './pages/DashboardOverview';
import { FileUploader } from './components/FileUploader';
import { QRManagementPage } from './pages/QRManagementPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PublicViewerPage } from './pages/PublicViewerPage';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">
        Loading QRCoder...
      </div>
    );
  }
  return user ? <>{children}</> : <Navigate to="/auth" replace />;
}

function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#111111]">Upload Files</h1>
        <p className="text-sm text-neutral-500">
          Upload any supported file to generate a permanent, scannable QR code.
        </p>
      </div>
      <FileUploader />
    </div>
  );
}

function SettingsPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111111]">Settings</h1>
      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft max-w-xl space-y-4">
        <div>
          <label className="text-xs font-semibold text-neutral-500">Name</label>
          <p className="text-sm font-bold text-[#111111]">{user?.name}</p>
        </div>
        <div>
          <label className="text-xs font-semibold text-neutral-500">Email</label>
          <p className="text-sm font-bold text-[#111111]">{user?.email}</p>
        </div>
      </div>
    </div>
  );
}

function HelpPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111111]">Help & Support</h1>
      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft max-w-2xl space-y-3 text-sm text-neutral-600">
        <p className="font-bold text-[#111111]">How to use QRCoder</p>
        <p>1. Go to <strong>Upload Files</strong> and drag-and-drop any image, PDF, Office doc, or video.</p>
        <p>2. Customize your QR code colors and download it as a high-resolution PNG or SVG.</p>
        <p>3. Share or print the QR code—anyone can scan it with their smartphone camera.</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/v/:shortCode" element={<PublicViewerPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="qr-codes" element={<QRManagementPage mode="qr" />} />
            <Route path="files" element={<QRManagementPage mode="files" />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <PWAInstallPrompt />
      </BrowserRouter>
    </AuthProvider>
  );
}
