import { UserPlus, MailCheck, KeyRound, LayoutDashboard } from "lucide-react";
import "./LandingWorkflow.css";

const steps = [
  {
    icon: <UserPlus size={18} />,
    title: "Request access",
    description:
      "A Super Admin invites you by email. Registration is invitation-only, so no one can self-register.",
  },
  {
    icon: <MailCheck size={18} />,
    title: "Verify your email",
    description:
      "Confirm your account with a 6-digit code sent to your inbox, then create a strong password.",
  },
  {
    icon: <KeyRound size={18} />,
    title: "Two-factor sign in",
    description:
      "On every login, verify your identity with an authenticator code, a recovery code, or an OTP.",
  },
  {
    icon: <LayoutDashboard size={18} />,
    title: "Manage everything",
    description:
      "Publish projects, approve download requests, reply to contacts, and watch activity roll in — live.",
  },
];

const LandingWorkflow = () => {
  return (
    <section className="landing-workflow" id="workflow">
      <div className="landing-section-head">
        <span className="landing-section-kicker">How it works</span>
        <h2 className="landing-section-title">From invite to signed in, in minutes</h2>
        <p className="landing-section-desc">
          A short, secure path from your inbox to the dashboard.
        </p>
      </div>

      <div className="landing-workflow-grid">
        {steps.map((s, i) => (
          <div className="landing-workflow-step" key={s.title}>
            <div className="landing-workflow-number">{i + 1}</div>
            <div className="landing-workflow-icon">{s.icon}</div>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LandingWorkflow;