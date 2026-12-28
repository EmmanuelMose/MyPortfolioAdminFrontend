import { Link } from "react-router-dom";
import ThemeToggle from "../../dashboad/components/theme-toggle/ThemeToggle";
import "./LandingHeader.css";

const LandingHeader = () => {
  return (
    <header className="landing-header">
      <Link to="/" className="landing-logo">
        <span className="landing-logo-text">
          Emmanuel Guru <span className="landing-logo-accent">Admin Panel</span>
        </span>
      </Link>
      <nav className="landing-header-nav">
        <a href="#features" className="landing-header-link">
          Features
        </a>
        <a href="#workflow" className="landing-header-link">
          Workflow
        </a>
        <a href="#roles" className="landing-header-link">
          Roles
        </a>
        <a href="#faq" className="landing-header-link">
          FAQ
        </a>
      </nav>
      <div className="landing-header-actions">
        <ThemeToggle />
        <Link to="/login" className="landing-header-login">
          Sign In
        </Link>
        <Link to="/register" className="landing-nav-btn">
          Get Started
        </Link>
      </div>
    </header>
  );
};

export default LandingHeader;