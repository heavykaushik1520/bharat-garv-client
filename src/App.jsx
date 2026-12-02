import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import DocumentTitle from './components/DocumentTitle'
import PreferredLanguageSync from './components/PreferredLanguageSync'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { ToastProvider } from './context/ToastContext'
import AdminLayout from './layouts/AdminLayout'
import Competition from './pages/Competition'
import Contact from './pages/Contact'
import Home from './pages/Home'
import MyCertificates from './pages/MyCertificates'
import ProfileSettings from './pages/ProfileSettings'
import ProgramRules from './pages/ProgramRules'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import SignIn from './pages/SignIn'
import Signup from './pages/Signup'
import ProgramPlayer from './pages/ProgramPlayer'
import AdminForgotPassword from './pages/admin/AdminForgotPassword'
import AdminResetPassword from './pages/admin/AdminResetPassword'
import AdminSignIn from './pages/admin/AdminSignIn'
import AnalyticsAdmin from './pages/admin/AnalyticsAdmin'
import ProgramDetailAdmin from './pages/admin/ProgramDetailAdmin'
import ProgramsAdmin from './pages/admin/ProgramsAdmin'
import SchoolsAdmin from './pages/admin/SchoolsAdmin'
import StudentsAdmin from './pages/admin/StudentsAdmin'

function PublicShell({ children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <Navbar />
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'}>
          <AuthProvider>
            <AdminAuthProvider>
            <ScrollToTop />
            <DocumentTitle />
            <PreferredLanguageSync />
            <Routes>
              <Route
                path="/"
                element={
                  <PublicShell>
                    <Home />
                  </PublicShell>
                }
              />
              <Route
                path="/competition"
                element={
                  <PublicShell>
                    <Competition />
                  </PublicShell>
                }
              />
              <Route
                path="/rules"
                element={
                  <PublicShell>
                    <ProgramRules />
                  </PublicShell>
                }
              />
              <Route path="/rules-faq" element={<Navigate to="/competition#faq" replace />} />
              <Route
                path="/programs"
                element={<Navigate to="/competition#participate" replace />}
              />
              <Route
                path="/programs/:programSlug"
                element={
                  <PublicShell>
                    <ProtectedRoute>
                      <ProgramPlayer />
                    </ProtectedRoute>
                  </PublicShell>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicShell>
                    <Contact />
                  </PublicShell>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicShell>
                    <Signup />
                  </PublicShell>
                }
              />
              <Route
                path="/signin"
                element={
                  <PublicShell>
                    <SignIn />
                  </PublicShell>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicShell>
                    <ForgotPassword />
                  </PublicShell>
                }
              />
              <Route
                path="/reset-password"
                element={
                  <PublicShell>
                    <ResetPassword />
                  </PublicShell>
                }
              />
              <Route
                path="/profile"
                element={
                  <PublicShell>
                    <ProtectedRoute>
                      <ProfileSettings />
                    </ProtectedRoute>
                  </PublicShell>
                }
              />
              <Route
                path="/certificates"
                element={
                  <PublicShell>
                    <ProtectedRoute>
                      <MyCertificates />
                    </ProtectedRoute>
                  </PublicShell>
                }
              />

              <Route path="/admin/signin" element={<AdminSignIn />} />
              <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
              <Route path="/admin/reset-password" element={<AdminResetPassword />} />

              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminLayout />
                  </AdminProtectedRoute>
                }
              >
                <Route index element={<Navigate to="analytics" replace />} />
                <Route path="analytics" element={<AnalyticsAdmin />} />
                <Route path="students" element={<StudentsAdmin />} />
                <Route path="schools" element={<SchoolsAdmin />} />
                <Route path="programs" element={<ProgramsAdmin />} />
                <Route path="programs/:programSlug" element={<ProgramDetailAdmin />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </AdminAuthProvider>
          </AuthProvider>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  )
}

export default App
