import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./LandingFooter.css";

const LandingFooter = () => {
  const [scrolled, setScrolled] = useState(false);
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const findScrollParent = (): HTMLElement | null => {
      let el: HTMLElement | null = footerRef.current?.parentElement || null;
      while (el) {
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if (overflowY === "auto" || overflowY === "scroll") return el;
        el = el.parentElement;
      }
      return null;
    };

    const scrollParent = findScrollParent();
    const target: HTMLElement | Window = scrollParent ?? window;

    const onScroll = () => {
      const y =
        target instanceof Window ? window.scrollY : (target as HTMLElement).scrollTop;
      setScrolled(y > 20);
    };

    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <footer
      ref={footerRef}
      className={`landing-footer ${scrolled ? "landing-footer-scrolled" : ""}`}
    >
      <div className="landing-footer-inner">
        <div className="landing-footer-brand">
          <span className="landing-footer-brand-main">Emmanuel Guru</span>
          <span className="landing-footer-brand-accent">Admin Panel</span>
          <p className="landing-footer-tagline">
            Secure portfolio management built for admins, trusted by visitors.
          </p>
          <div className="landing-footer-badges">
            <span className="landing-footer-badge">Invite only</span>
            <span className="landing-footer-badge">2FA</span>
            <span className="landing-footer-badge">Audited</span>
          </div>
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
        <div className="landing-footer-bottom-links">
          <Link to="/login" className="landing-footer-bottom-link">
            Sign In
          </Link>
          <Link to="/register" className="landing-footer-bottom-link">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;