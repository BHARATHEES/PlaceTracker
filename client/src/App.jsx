import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentCompanies from './pages/student/Companies.jsx';
import StudentCompanyDetail from './pages/student/CompanyDetail.jsx';
import StudentApplications from './pages/student/Applications.jsx';
import StudentApplicationDetail from './pages/student/ApplicationDetail.jsx';
import StudentPreparation from './pages/student/Preparation.jsx';
import StudentProfile from './pages/student/Profile.jsx';
import StudentSettings from './pages/student/Settings.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminCompanies from './pages/admin/Companies.jsx';
import AdminCompanyDetail from './pages/admin/CompanyDetail.jsx';
import AdminApplications from './pages/admin/Applications.jsx';
import AdminApplicationDetail from './pages/admin/ApplicationDetail.jsx';
import AdminStudents from './pages/admin/Students.jsx';
import AdminProfile from './pages/admin/Profile.jsx';
import AdminSettings from './pages/admin/Settings.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Student */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/companies" element={<StudentCompanies />} />
            <Route path="/student/companies/:id" element={<StudentCompanyDetail />} />
            <Route path="/student/applications" element={<StudentApplications />} />
            <Route path="/student/applications/:id" element={<StudentApplicationDetail />} />
            <Route path="/student/preparation" element={<StudentPreparation />} />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route path="/student/settings" element={<StudentSettings />} />
          </Route>

          {/* Admin */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/companies" element={<AdminCompanies />} />
            <Route path="/admin/companies/:id" element={<AdminCompanyDetail />} />
            <Route path="/admin/applications" element={<AdminApplications />} />
            <Route path="/admin/applications/:id" element={<AdminApplicationDetail />} />
            <Route path="/admin/students" element={<AdminStudents />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
