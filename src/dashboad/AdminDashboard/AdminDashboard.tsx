import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminDrawer from "./aside/AdminDrawer";
import ThemeToggle from "../components/theme-toggle/ThemeToggle";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setIsMobileOpen(false);
        setIsDrawerOpen(true);
      } else {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const toggleDrawer = () => {
    if (window.innerWidth <= 1024) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsDrawerOpen((prev) => !prev);
    }
  };

  const requestLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/", { replace: true });
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const roleLabel = user?.role === "super_admin" ? "Super Admin" : "Admin";
  const roleClass = user?.role === "super_admin" ? "role-super" : "role-admin";
  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "AD";
  };

  return (
    <div className="admin-dashboard-layout">
      {isMobileOpen && (
        <div className="admin-dashboard-backdrop" onClick={() => setIsMobileOpen(false)} />
      )}

      <div className={`admin-dashboard-drawer-wrapper ${isMobileOpen ? "mobile-open" : ""}`}>
        <AdminDrawer
          isSidebarOpen={isMobileOpen ? true : isDrawerOpen}
          onToggle={toggleDrawer}
          onCloseMobile={() => setIsMobileOpen(false)}
          onLogout={requestLogout}
        />
      </div>

      <div className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <div className="admin-dashboard-header-left">
            <button
              onClick={toggleDrawer}
              className="admin-dashboard-menu-btn"
              aria-label="Toggle menu"
              aria-expanded={isMobileOpen || isDrawerOpen}
            >
              <span />
              <span />
              <span />
            </button>
            <h1 className="admin-dashboard-title" title="Welcome To Emmanuel Guru Portfolio Management Page">
              <span className="admin-dashboard-title-accent">Welcome</span>{" "}
              <span className="admin-dashboard-title-rest">
                To Emmanuel Guru Portfolio Management Page
              </span>
            </h1>
          </div>
          <div className="admin-dashboard-header-right">
            <ThemeToggle />
            <div className={`admin-dashboard-role-badge ${roleClass}`}>{roleLabel}</div>
            <div className="admin-dashboard-user-chip">
              <div className="admin-dashboard-user-avatar">{getInitials()}</div>
              <span className="admin-dashboard-user-email">{user?.email}</span>
            </div>
          </div>
        </header>

        <main className="admin-dashboard-content">
          <div className="admin-dashboard-content-inner" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      {showLogoutConfirm && (
        <div className="logout-confirm-overlay" onClick={cancelLogout}>
          <div className="logout-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Log out of your account?</h4>
            <p>
              You will be signed out of the admin panel and returned to the public site.
            </p>
            <div className="logout-confirm-actions">
              <button className="logout-confirm-no" onClick={cancelLogout}>
                No, Stay
              </button>
              <button className="logout-confirm-yes" onClick={confirmLogout}>
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;