import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import ThemeToggle from "../../dashboad/components/theme-toggle/ThemeToggle";
import "./LandingHeader.css";

const LandingHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const findScrollParent = (): HTMLElement | null => {
      let el: HTMLElement | null = headerRef.current?.parentElement || null;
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

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        ref={headerRef}
        className={`landing-header ${scrolled ? "landing-header-scrolled" : ""}`}
      >
        <Link to="/" className="landing-logo" onClick={closeMenu}>
          <span className="landing-logo-text">
            EmmanuelGuru <span className="landing-logo-accent">Admin Panel</span>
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
          <button
            type="button"
            className="landing-header-burger"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} strokeWidth={2.4} /> : <Menu size={18} strokeWidth={2.4} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="landing-mobile-backdrop" onClick={closeMenu} />
      )}

      <aside
        className={`landing-mobile-menu ${menuOpen ? "landing-mobile-menu-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <nav className="landing-mobile-nav">
          <a href="#features" className="landing-mobile-link" onClick={closeMenu}>
            Features
          </a>
          <a href="#workflow" className="landing-mobile-link" onClick={closeMenu}>
            Workflow
          </a>
          <a href="#roles" className="landing-mobile-link" onClick={closeMenu}>
            Roles
          </a>
          <a href="#faq" className="landing-mobile-link" onClick={closeMenu}>
            FAQ
          </a>
        </nav>

        <div className="landing-mobile-actions">
          <Link to="/login" className="landing-mobile-btn landing-mobile-btn-ghost" onClick={closeMenu}>
            Sign In
          </Link>
          <Link to="/register" className="landing-mobile-btn landing-mobile-btn-primary" onClick={closeMenu}>
            Get Started
          </Link>
        </div>
      </aside>
    </>
  );
};

export default LandingHeader;