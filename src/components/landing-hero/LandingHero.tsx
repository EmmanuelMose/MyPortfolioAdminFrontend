import { Link } from "react-router-dom";
import { Shield, ArrowRight, Sparkles } from "lucide-react";
import heroBg from "../../assets/images/HeroImage.jpg";
import "./LandingHero.css";

const stats = [
  { value: "50+", label: "Projects Managed" },
  { value: "20+", label: "Certifications" },
  { value: "500+", label: "Downloads Approved" },
  { value: "24/7", label: "Activity Tracking" },
];

const LandingHero = () => {
  return (
    <section
      className="landing-hero"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="landing-hero-bg" style={{ backgroundImage: `url(${heroBg})` }} />
      <div className="landing-hero-overlay" />
      <div className="landing-hero-glow" />

      <div className="landing-hero-content">
        <div className="landing-badge">
          <Shield size={14} />
          <span>PORTFOLIO MANAGEMENT</span>
        </div>

        <div className="landing-hero-main">
          <h1 className="landing-title">
            Emmanuel&apos;s <span>Portfolio</span> Admin
          </h1>

          <p className="landing-description">
            A private workspace built for managing everything your portfolio
            publishes. Curate projects, certifications, experience, education,
            downloads and visitor messages from one secure dashboard, with
            role based access, two factor verification and a complete audit
            trail behind every action you take.
          </p>

          <div className="landing-hero-actions">
            <Link
              to="/register"
              className="landing-hero-btn"
            >
              Get Started
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/login"
              className="landing-hero-btn"
            >
              <Sparkles size={14} />
              Sign In
            </Link>
          </div>
        </div>

        <div className="landing-hero-note">
          <span>Invitation only access</span>
          <span className="landing-hero-note-sep">·</span>
          <span>Two factor authentication</span>
          <span className="landing-hero-note-sep">·</span>
          <span>Full audit trail</span>
        </div>
      </div>

      <div className="landing-hero-stats">
        {stats.map((s, i) => (
          <div key={s.label} className="landing-hero-stats-item">
            <div className="landing-hero-stat">
              <span className="landing-hero-stat-value">{s.value}</span>
              <span className="landing-hero-stat-label">{s.label}</span>
            </div>
            {i < stats.length - 1 && <div className="landing-hero-stat-divider" />}
          </div>
        ))}
      </div>
    </section>
  );
};

export default LandingHero;