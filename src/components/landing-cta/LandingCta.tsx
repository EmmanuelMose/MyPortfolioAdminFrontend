import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import "./LandingCta.css";

const LandingCta = () => {
  return (
    <section className="landing-cta">
      <div className="landing-cta-inner">
        <div className="landing-cta-icon">
          <ShieldCheck size={22} />
        </div>
        <h2 className="landing-cta-title">Ready to take control?</h2>
        <p className="landing-cta-desc">
          Sign in to your dashboard or start with an invite from a Super Admin.
        </p>
        <div className="landing-cta-actions">
          <Link to="/login" className="landing-cta-btn landing-cta-btn-primary">
            Sign In
            <ArrowRight size={14} />
          </Link>
          <Link to="/register" className="landing-cta-btn landing-cta-btn-ghost">
            Register with an invite
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LandingCta;