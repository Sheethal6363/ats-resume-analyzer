import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ResumeProvider } from './context/ResumeContext';

// Layout
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Resumes from './pages/Resumes';
import Analyzer from './pages/Analyzer';
import JobMatch from './pages/JobMatch';
import Improver from './pages/Improver';
import CoverLetterPage from './pages/CoverLetterPage';
import CareerCoach from './pages/CareerCoach';
import MockInterview from './pages/MockInterview';
import PortfolioAnalyzer from './pages/PortfolioAnalyzer';
import ResumeBuilder from './pages/ResumeBuilder';
import JobTracker from './pages/JobTracker';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/resumes" element={<Resumes />} />
            <Route path="/analyzer" element={<Analyzer />} />
            <Route path="/job-match" element={<JobMatch />} />
            <Route path="/improver" element={<Improver />} />
            <Route path="/cover-letter" element={<CoverLetterPage />} />
            <Route path="/career-coach" element={<CareerCoach />} />
            <Route path="/mock-interview" element={<MockInterview />} />
            <Route path="/portfolio" element={<PortfolioAnalyzer />} />
            <Route path="/builder" element={<ResumeBuilder />} />
            <Route path="/job-tracker" element={<JobTracker />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ResumeProvider>
          <BrowserRouter>
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
            <Routes>
              {/* Public Unprotected Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected SaaS App Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/*" element={<AppLayout />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ResumeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
