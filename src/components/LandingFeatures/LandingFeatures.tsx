import {
  Layers,
  Lock,
  Activity,
  FileCheck,
  MessageSquare,
  GraduationCap,
} from "lucide-react";
import "./LandingFeatures.css";

const features = [
  {
    icon: <Layers size={22} />,
    title: "Content Control",
    description:
      "Manage projects, certifications, and profile details from a single unified dashboard. Everything you publish lives here.",
  },
  {
    icon: <Lock size={22} />,
    title: "Secure Access",
    description:
      "Role-based authentication with invitation-only registration so only trusted admins can reach sensitive areas.",
  },
  {
    icon: <Activity size={22} />,
    title: "Activity Logs",
    description:
      "Every login, edit, and download approval is tracked so you always know exactly what changed and who did it.",
  },
  {
    icon: <FileCheck size={22} />,
    title: "Download Requests",
    description:
      "Approve or reject visitor download requests for your CV and resume. Approved requests stay active until used.",
  },
  {
    icon: <MessageSquare size={22} />,
    title: "Live Chat",
    description:
      "Real-time conversations between admins and visitors with presence, typing indicators, and read receipts.",
  },
  {
    icon: <GraduationCap size={22} />,
    title: "Pictorials & Moments",
    description:
      "Curated galleries for tech moments and everyday life, with categories, lightbox viewing, and captions.",
  },
];

const LandingFeatures = () => {
  return (
    <section className="landing-features" id="features">
      <div className="landing-section-head">
        <span className="landing-section-kicker">Everything you need</span>
        <h2 className="landing-section-title">Built for complete portfolio control</h2>
        <p className="landing-section-desc">
          One dashboard to shape how visitors discover, read, and contact you.
        </p>
      </div>

      <div className="landing-features-grid">
        {features.map((f) => (
          <div className="landing-feature" key={f.title}>
            <div className="landing-feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LandingFeatures;