import { ShieldCheck, UserCog, Eye, CheckCircle } from "lucide-react";
import "./LandingRoles.css";

const roles = [
  {
    icon: <ShieldCheck size={20} />,
    name: "Super Admin",
    accent: "role-super",
    description:
      "Full platform control. Manages admins, settings, security, logs, and every piece of portfolio content.",
    perks: [
      "Manage admin accounts & invites",
      "Configure site settings",
      "TOTP security & backup codes",
      "View full activity audit trail",
    ],
  },
  {
    icon: <UserCog size={20} />,
    name: "Admin",
    accent: "role-admin",
    description:
      "Content and support access. Publishes portfolio items, replies to visitors, and reviews download requests.",
    perks: [
      "Publish projects & certifications",
      "Reply to contact threads",
      "Chat with visitors in real time",
      "Approve download requests (when granted)",
    ],
  },
  {
    icon: <Eye size={20} />,
    name: "Visitor",
    accent: "role-visitor",
    description:
      "Not an admin. Views the public portfolio, submits contact messages, requests downloads, and uses live chat.",
    perks: [
      "Browse portfolio content",
      "Send contact inquiries",
      "Request CV / resume downloads",
      "Chat with admins directly",
    ],
  },
];

const LandingRoles = () => {
  return (
    <section className="landing-roles" id="roles">
      <div className="landing-section-head">
        <span className="landing-section-kicker">Access levels</span>
        <h2 className="landing-section-title">Three roles. One secure system.</h2>
        <p className="landing-section-desc">
          Every account is scoped to exactly what it needs — nothing more.
        </p>
      </div>

      <div className="landing-roles-grid">
        {roles.map((r) => (
          <div className={`landing-role ${r.accent}`} key={r.name}>
            <div className="landing-role-head">
              <div className="landing-role-icon">{r.icon}</div>
              <div className="landing-role-name">{r.name}</div>
            </div>
            <p className="landing-role-desc">{r.description}</p>
            <ul className="landing-role-perks">
              {r.perks.map((p) => (
                <li key={p}>
                  <CheckCircle size={13} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LandingRoles;