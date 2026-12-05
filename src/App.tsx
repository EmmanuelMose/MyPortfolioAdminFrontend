import { BrowserRouter, useRoutes, Navigate, Outlet } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";

import LandingPage from "./dashboad/pages/LandingPage";
import Login from "./dashboad/pages/Login";
import Register from "./dashboad/pages/Register";
import ForgotPassword from "./dashboad/pages/ForgetPassword";
import Verify2FA from "./dashboad/pages/Verify2FA";

import AdminDashboard from "./dashboad/AdminDashboard/AdminDashboard";
import HeroProfile from "./dashboad/AdminDashboard/hero-profile/HeroProfile";
import HeroSkills from "./dashboad/AdminDashboard/hero-skills/HeroSkills";
import SocialLinks from "./dashboad/AdminDashboard/social-links/SocialLinks";
import Experience from "./dashboad/AdminDashboard/experience/Experience";
import Education from "./dashboad/AdminDashboard/education/Education";
import Technologies from "./dashboad/AdminDashboard/technologies/Technologies";
import Projects from "./dashboad/AdminDashboard/projects/Projects";
import Certifications from "./dashboad/AdminDashboard/certifications/Certifications";
import CommunityMoments from "./dashboad/AdminDashboard/community-moments/CommunityMoments";
import Pictorials from "./dashboad/AdminDashboard/pictorials/Pictorials";
import Resume from "./dashboad/AdminDashboard/resume/Resume";
import Contact from "./dashboad/AdminDashboard/contact/Contact";
import DownloadRequests from "./dashboad/AdminDashboard/download-requests/DownloadRequests";
import Admins from "./dashboad/AdminDashboard/admins/Admins";
import Settings from "./dashboad/AdminDashboard/settings/Settings";
import Logs from "./dashboad/AdminDashboard/logs/Logs";
import Security from "./dashboad/AdminDashboard/security/Security";

const ProtectedRoute = () => {
  const { user, token } = useAuth();
  
  // Hard fallback: If React state hasn't updated yet, check localStorage directly
  const savedToken = localStorage.getItem("token");
  const savedUser = localStorage.getItem("user");

  if ((!token && !savedToken) || (!user && !savedUser)) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
};

const RoleRoute = ({ roles }: { roles: ("super_admin" | "admin")[] }) => {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard/hero" replace />;
  }
  return <Outlet />;
};

const routes = [
  { path: "/", element: <LandingPage /> },
  { path: "/login", element: <Login /> },
  { path: "/login/verify-2fa", element: <Verify2FA /> },
  { path: "/register", element: <Register /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/dashboard",
        element: <AdminDashboard />,
        children: [
          { index: true, element: <Navigate to="/dashboard/hero" replace /> },
          { path: "hero", element: <HeroProfile /> },
          { path: "hero-skills", element: <HeroSkills /> },
          { path: "social-links", element: <SocialLinks /> },
          { path: "experience", element: <Experience /> },
          { path: "education", element: <Education /> },
          { path: "technologies", element: <Technologies /> },
          { path: "projects", element: <Projects /> },
          { path: "certifications", element: <Certifications /> },
          { path: "community-moments", element: <CommunityMoments /> },
          { path: "pictorials", element: <Pictorials /> },
          { path: "resume", element: <Resume /> },
          { path: "contact", element: <Contact /> },
          { path: "download-requests", element: <DownloadRequests /> },
          {
            element: <RoleRoute roles={["super_admin"]} />,
            children: [
              { path: "admins", element: <Admins /> },
              { path: "settings", element: <Settings /> },
              { path: "logs", element: <Logs /> },
              { path: "security", element: <Security /> },
            ],
          },
        ],
      },
    ],
  },
];

function AppRoutes() {
  return useRoutes(routes);
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          closeButton
          duration={4000}
          toastOptions={{
            style: {
              background: "#ffffff",
              color: "#000000",
              border: "1px solid #e5e5e5",
              fontWeight: 500,
              fontSize: "14px",
              borderRadius: "10px",
              boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5)",
            },
            classNames: {
              error: "sonner-toast-error",
              success: "sonner-toast-success",
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;