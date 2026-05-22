import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";

import PrivateRoute from "./components/PrivateRoute";
import RoleRoute from "./components/RoleRoute";

// Public Pages
import HomePage from "./pages/HomePage";
import JobListPage from "./pages/JobListPage";
import JobDetailPage from "./pages/JobDetailPage";

// Auth Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Profile Pages
import ProfilePage from "./pages/ProfilePage";
import EditProfilePage from "./pages/EditProfilePage";
import ChangePasswordPage from "./pages/ChangePasswordPage";

// Student Pages
import RecommendedJobsPage from "./pages/RecommendedJobsPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import MyApplicationsPage from "./pages/MyApplicationsPage";

// Recruiter Pages
import RecruiterDashboard from "./pages/RecruiterDashboard";
import RecruiterJobsPage from "./pages/RecruiterJobsPage";
import RecruiterApplicantsPage from "./pages/RecruiterApplicantsPage";
import CreateJobPage from "./pages/CreateJobPage";
import EditJobPage from "./pages/EditJobPage";
import ApplicantsPage from "./pages/ApplicantsPage";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminRecruitersPage from "./pages/AdminRecruitersPage";
import PendingRecruitersPage from "./pages/PendingRecruitersPage";
import AdminJobsPage from "./pages/AdminJobsPage";
import AdminUsersPage from "./pages/AdminUsersPage";

// Misc
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <Routes>

      {/* ================================================= */}
      {/* PUBLIC ROUTES                                     */}
      {/* ================================================= */}

      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      <Route
        path="/jobs"
        element={
          <MainLayout>
            <JobListPage />
          </MainLayout>
        }
      />

      <Route
        path="/jobs/:id"
        element={
          <MainLayout>
            <JobDetailPage />
          </MainLayout>
        }
      />

      {/* ================================================= */}
      {/* AUTH ROUTES                                       */}
      {/* ================================================= */}

      <Route
        path="/login"
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />

      <Route
        path="/register"
        element={
          <AuthLayout>
            <RegisterPage />
          </AuthLayout>
        }
      />

      {/* ================================================= */}
      {/* PROFILE ROUTES                                    */}
      {/* ================================================= */}

      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/profile/edit"
        element={
          <PrivateRoute>
            <MainLayout>
              <EditProfilePage />
            </MainLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/profile/change-password"
        element={
          <PrivateRoute>
            <MainLayout>
              <ChangePasswordPage />
            </MainLayout>
          </PrivateRoute>
        }
      />

      {/* ================================================= */}
      {/* STUDENT ROUTES                                    */}
      {/* ================================================= */}

      <Route
        path="/recommended-jobs"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["student"]}>
              <MainLayout>
                <RecommendedJobsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/saved-jobs"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["student"]}>
              <MainLayout>
                <SavedJobsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/my-applications"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["student"]}>
              <MainLayout>
                <MyApplicationsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* ================================================= */}
      {/* RECRUITER ROUTES                                  */}
      {/* ================================================= */}

      <Route
        path="/recruiter/dashboard"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <RecruiterDashboard />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/jobs"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <RecruiterJobsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/jobs/:id/applicants"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <RecruiterApplicantsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/jobs/create"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <CreateJobPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/create-job"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <CreateJobPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/edit-job/:id"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <EditJobPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/recruiter/applicants/:id"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["recruiter"]}>
              <MainLayout>
                <ApplicantsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* ================================================= */}
      {/* ADMIN ROUTES                                      */}
      {/* ================================================= */}

      <Route
        path="/admin/dashboard"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <MainLayout>
                <AdminDashboard />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/recruiters"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <MainLayout>
                <AdminRecruitersPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/pending-recruiters"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <MainLayout>
                <PendingRecruitersPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/jobs"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <MainLayout>
                <AdminJobsPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <MainLayout>
                <AdminUsersPage />
              </MainLayout>
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* ================================================= */}
      {/* 404 ROUTE                                         */}
      {/* ================================================= */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}

export default App;
