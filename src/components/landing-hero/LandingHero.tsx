import { Link } from "react-router-dom";
import { Shield, ArrowRight, Sparkles } from "lucide-react";
import "./LandingHero.css";

const LandingHero = () => {
  return (
    <section className="landing-hero">
      <div className="landing-badge">
        <Shield size={14} />
        PORTFOLIO MANAGEMENT
      </div>

      <h1 className="landing-title">
        Emmanuel&apos;s <span>Portfolio</span> Admin
      </h1>

      <p className="landing-description">
        A secure, invitation-only dashboard built to manage your portfolio
        content, projects, certifications, and download requests — all from
        one powerful place. Sign in to take full control of everything you
        publish.
      </p>

      <div className="landing-hero-actions">
        <Link to="/register" className="landing-hero-btn landing-hero-btn-primary">
          Get Started
          <ArrowRight size={14} />
        </Link>
        <Link to="/login" className="landing-hero-btn landing-hero-btn-ghost">
          <Sparkles size={14} />
          Sign In
        </Link>
      </div>

      <div className="landing-hero-note">
        Invitation-only access · Two-factor authentication · Full audit trail
      </div>
    </section>
  );
};

export default LandingHero;