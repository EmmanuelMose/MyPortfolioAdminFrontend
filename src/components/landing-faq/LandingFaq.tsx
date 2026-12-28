import { useState } from "react";
import { ChevronDown } from "lucide-react";
import "./LandingFaq.css";

const faqs = [
  {
    q: "How do I get an admin account?",
    a: "A Super Admin sends you an email invitation. You'll get a link to /register where you set your password. Registration is invitation-only — public sign-ups are disabled.",
  },
  {
    q: "What does two-factor authentication protect?",
    a: "Every login requires a second factor: an authenticator code (TOTP), a saved recovery code, or a one-time code sent to your email or WhatsApp. Without one of these, even a stolen password can't sign you in.",
  },
  {
    q: "Can admins approve download requests?",
    a: "Only if a Super Admin grants them the canApproveDownloads permission on the Admins page. Otherwise, admins can see requests but not approve or reject them.",
  },
  {
    q: "How is my activity tracked?",
    a: "Every admin action — login, edit, publish, delete, reply, approve — is written to the audit log with your identity, action type, and IP. Super Admins can view the full trail and clear logs if needed.",
  },
  {
    q: "What happens if I lose my authenticator?",
    a: "Use one of your saved recovery codes to sign in. Recovery codes are single-use and were shown when you first set up TOTP on the Security page. After signing in, generate fresh ones.",
  },
  {
    q: "Can I switch between dark and light mode?",
    a: "Yes. The toggle lives in the top-right of every admin page (and on this landing page). Your choice is saved to your browser and applies everywhere — dashboard, login, and public forms.",
  },
];

const LandingFaq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="landing-faq" id="faq">
      <div className="landing-section-head">
        <span className="landing-section-kicker">Questions</span>
        <h2 className="landing-section-title">Frequently asked</h2>
        <p className="landing-section-desc">
          Short answers to the things new admins usually ask first.
        </p>
      </div>

      <div className="landing-faq-list">
        {faqs.map((f, i) => {
          const open = openIndex === i;
          return (
            <div className={`landing-faq-item ${open ? "landing-faq-item-open" : ""}`} key={f.q}>
              <button
                type="button"
                className="landing-faq-q"
                onClick={() => setOpenIndex(open ? null : i)}
                aria-expanded={open}
              >
                <span>{f.q}</span>
                <ChevronDown size={16} className="landing-faq-caret" />
              </button>
              <div className="landing-faq-a">
                <p>{f.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LandingFaq;