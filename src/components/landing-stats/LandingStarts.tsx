import "./LandingStats.css";

const stats = [
  { value: "50+", label: "Projects Managed" },
  { value: "20+", label: "Certifications" },
  { value: "500+", label: "Downloads Approved" },
  { value: "24/7", label: "Activity Tracking" },
];

const LandingStats = () => {
  return (
    <section className="landing-stats">
      {stats.map((s, i) => (
        <div key={s.label} className="landing-stats-item">
          <div className="landing-stat">
            <span className="landing-stat-value">{s.value}</span>
            <span className="landing-stat-label">{s.label}</span>
          </div>
          {i < stats.length - 1 && <div className="landing-stat-divider" />}
        </div>
      ))}
    </section>
  );
};

export default LandingStats;