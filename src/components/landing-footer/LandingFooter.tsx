import { Link } from "react-router-dom";
import "./LandingFooter.css";

const LandingFooter = () => {
  return (
    <footer className="landing-footer">
      <div className="landing-footer-inner">
        <div className="landing-footer-brand">
          <span className="landing-footer-brand-main">Emmanuel Guru</span>
          <span className="landing-footer-brand-accent">Admin Panel</span>
          <p className="landing-footer-tagline">
            Secure portfolio management built for admins, trusted by visitors.
          </p>
        </div>

        <div className="landing-footer-col">
          <span className="landing-footer-col-title">Product</span>
          <a href="#features" className="landing-footer-link">
            Features
          </a>
          <a href="#workflow" className="landing-footer-link">
            Workflow
          </a>
          <a href="#roles" className="landing-footer-link">
            Roles
          </a>
          <a href="#faq" className="landing-footer-link">
            FAQ
          </a>
        </div>

        <div className="landing-footer-col">
          <span className="landing-footer-col-title">Account</span>
          <Link to="/login" className="landing-footer-link">
            Sign In
          </Link>
          <Link to="/register" className="landing-footer-link">
            Register
          </Link>
          <Link to="/forgot-password" className="landing-footer-link">
            Forgot Password
          </Link>
        </div>

        <div className="landing-footer-col">
          <span className="landing-footer-col-title">Security</span>
          <span className="landing-footer-note">Two-factor authentication</span>
          <span className="landing-footer-note">Invitation-only access</span>
          <span className="landing-footer-note">Full audit trail</span>
        </div>
      </div>

      <div className="landing-footer-bottom">
        <p>All rights reserved &copy; EmmanuelMose {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
};

export default LandingFooter;