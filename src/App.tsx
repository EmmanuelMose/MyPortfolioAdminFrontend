import { BrowserRouter, useRoutes, Navigate, Outlet } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";

import LandingPage from "./dashboad/pages/LandingPage";
import Login from "./dashboad/pages/Login";
import Register from "./dashboad/pages/Register";
import ForgotPassword from "./dashboad/pages/ForgetPassword";
import Verify2FA from "./dashboad/pages/Verify2FA";
import NotFound from "./dashboad/pages/NotFound";

import AdminDashboard from "./dashboad/AdminDashboard/AdminDashboard";
import Overview from "./dashboad/AdminDashboard/overview/Overview";
import Chat from "./dashboad/AdminDashboard/chat/Chat";
import AdminConversations from "./dashboad/AdminDashboard/chat/AdminConversations";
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

const DashboardRedirect = () => {
  const { user } = useAuth();
  const savedUser = localStorage.getItem("user");

  let role: "super_admin" | "admin" | null = user?.role ?? null;
  if (!role && savedUser) {
    try {
      const parsed = JSON.parse(savedUser);
      if (parsed?.role === "super_admin" || parsed?.role === "admin") {
        role = parsed.role;
      }
    } catch {
      role = null;
    }
  }

  if (role === "super_admin") {
    return <Navigate to="/dashboard/overview" replace />;
  }
  return <Navigate to="/dashboard/hero" replace />;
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
          { index: true, element: <DashboardRedirect /> },
          { path: "chat", element: <Chat /> },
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
              { path: "overview", element: <Overview /> },
              { path: "admin-conversations", element: <AdminConversations /> },
              { path: "admins", element: <Admins /> },
              { path: "settings", element: <Settings /> },
              { path: "security", element: <Security /> },
              { path: "logs", element: <Logs /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFound /> },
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