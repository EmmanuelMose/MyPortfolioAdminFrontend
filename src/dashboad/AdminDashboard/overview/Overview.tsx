import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../context/AuthContext";
import { listAdmins } from "../../../Features/admins/admins";
import { listContacts } from "../../../Features/contact/contact";
import { listDownloadRequests } from "../../../Features/downloadRequests/downloadRequests";
import { listProjects } from "../../../Features/projects/projects";
import { listCertifications } from "../../../Features/certifications/certifications";
import { listEducation } from "../../../Features/education/education";
import { listExperience } from "../../../Features/experience/experience";
import { listTechnologies } from "../../../Features/technologies/technologies";
import { listCommunityMoments } from "../../../Features/community-moments/communityMoments";
import { listPictorials } from "../../../Features/pictorials/pictorials";
import { listSocialLinks } from "../../../Features/social-links/socialLinks";
import { listHeroSkills } from "../../../Features/hero-skills/heroSkills";
import { getResume } from "../../../Features/resume/resume";
import { listSettings } from "../../../Features/settings/settings";
import { listLogs } from "../../../Features/activity-logs/activity-logs";
import "./Overview.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const formatDate = (raw?: string | null): string => {
  if (!raw) return "";
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const badgeClass = (userType: string) => {
  if (userType === "visitor") return "ov-badge ov-badge-visitor";
  if (userType === "super_admin") return "ov-badge ov-badge-super";
  return "ov-badge ov-badge-admin";
};

const badgeLabel = (userType: string) => {
  if (userType === "visitor") return "Visitor";
  if (userType === "super_admin") return "Super Admin";
  return "Admin";
};

const safeData = <T,>(res: any): T[] => {
  if (res && Array.isArray(res.data)) return res.data as T[];
  return [];
};

const safeOne = <T,>(res: any): T | null => {
  if (res && res.data) return res.data as T;
  return null;
};

const Overview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [admins, setAdmins] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [downloads, setDownloads] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [technologies, setTechnologies] = useState<any[]>([]);
  const [moments, setMoments] = useState<any[]>([]);
  const [pictorials, setPictorials] = useState<any[]>([]);
  const [socialLinks, setSocialLinks] = useState<any[]>([]);
  const [heroSkills, setHeroSkills] = useState<any[]>([]);
  const [resume, setResume] = useState<any>(null);
  const [settings, setSettings] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    const results = await Promise.allSettled([
      listAdmins(),
      listContacts(),
      listDownloadRequests(),
      listProjects(),
      listCertifications(),
      listEducation(),
      listExperience(),
      listTechnologies(),
      listCommunityMoments(),
      listPictorials(),
      listSocialLinks(),
      listHeroSkills(),
      getResume(),
      listSettings(),
      listLogs(),
    ]);

    const value = (i: number) =>
      results[i].status === "fulfilled" ? (results[i] as PromiseFulfilledResult<any>).value : null;

    const failures = results.filter((r) => r.status === "rejected");
    if (failures.length > 0) {
      const first = failures[0] as PromiseRejectedResult;
      toast.error(extractMessage(first.reason, "Some data could not be loaded"));
    }

    setAdmins(safeOne(value(0)));
    setContacts(safeData(value(1)));
    setDownloads(safeData(value(2)));
    setProjects(safeData(value(3)));
    setCerts(safeData(value(4)));
    setEducation(safeData(value(5)));
    setExperience(safeData(value(6)));
    setTechnologies(safeData(value(7)));
    setMoments(safeData(value(8)));
    setPictorials(safeData(value(9)));
    setSocialLinks(safeData(value(10)));
    setHeroSkills(safeData(value(11)));
    setResume(safeOne(value(12)));
    setSettings(safeData(value(13)));
    setLogs(safeData(value(14)));

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (user && user.role === "super_admin") load();
    else if (user) navigate("/dashboard/hero", { replace: true });
  }, [load, user, navigate]);

  if (!user || user.role !== "super_admin") return null;

  if (loading) {
    return (
      <div className="ov-page">
        <div className="ov-loading">
          <span className="ov-spin" />
          <span>Loading overview...</span>
        </div>
      </div>
    );
  }

  const firstName = user.firstName || "Super Admin";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const registeredAdmins = admins?.registered?.length ?? 0;
  const pendingInvites = admins?.pendingInvites?.length ?? 0;
  const totalAdmins = registeredAdmins + pendingInvites;

  const totalContacts = contacts.length;
  const pendingContacts = contacts.filter((c) => c.status === "pending");
  const solvedContacts = totalContacts - pendingContacts.length;

  const totalDownloads = downloads.length;
  const pendingDownloads = downloads.filter((d) => d.status === "PENDING").length;
  const approvedDownloads = downloads.filter((d) => d.status === "APPROVED").length;
  const rejectedDownloads = downloads.filter((d) => d.status === "REJECTED").length;
  const usedDownloads = downloads.filter((d) => d.status === "USED").length;

  const publishedProjects = projects.filter((p) => p.isPublished).length;

  const adminLogs = logs.filter((l) => l.userType !== "visitor");
  const visitorLogs = logs.filter((l) => l.userType === "visitor");

  const settingsMap: Record<string, string> = {};
  settings.forEach((s) => {
    settingsMap[s.settingKey] = s.settingValue;
  });

  const maxAdminLimit = settingsMap["max_admin_limit"]
    ? parseInt(settingsMap["max_admin_limit"], 10)
    : 5;

  const resumeFile =
    resume && (resume.fileCloudinaryUrl || resume.fileUrl)
      ? (resume.fileCloudinaryUrl || resume.fileUrl).split("?")[0].split("/").pop() || "resume.pdf"
      : null;

  const totalContentItems =
    projects.length +
    certs.length +
    education.length +
    experience.length +
    technologies.length +
    moments.length +
    pictorials.length +
    socialLinks.length +
    heroSkills.length;

  const activityBreakdown: Record<string, number> = {};
  logs.forEach((l) => {
    activityBreakdown[l.actionType] = (activityBreakdown[l.actionType] || 0) + 1;
  });
  const topActivity = Object.keys(activityBreakdown)
    .sort((a, b) => activityBreakdown[b] - activityBreakdown[a])
    .slice(0, 6);

  const recentActivity = logs.slice(0, 10);
  const recentPendingContacts = pendingContacts.slice(0, 5);

  const statCards = [
    {
      id: "admins",
      label: "Total Admins",
      value: totalAdmins,
      sub: `${registeredAdmins} registered · ${pendingInvites} pending`,
      link: "/dashboard/admins",
    },
    {
      id: "contacts",
      label: "Pending Contacts",
      value: pendingContacts.length,
      sub: `${totalContacts} total · ${solvedContacts} solved`,
      link: "/dashboard/contact",
    },
    {
      id: "downloads",
      label: "Download Requests",
      value: totalDownloads,
      sub: `${pendingDownloads} pending · ${approvedDownloads} approved`,
      link: "/dashboard/download-requests",
    },
    {
      id: "content",
      label: "Content Items",
      value: totalContentItems,
      sub: `${projects.length} projects · ${certs.length} certs`,
      link: "/dashboard/projects",
    },
    {
      id: "logs",
      label: "Activity Logs",
      value: logs.length,
      sub: `${adminLogs.length} admin · ${visitorLogs.length} visitor`,
      link: "/dashboard/logs",
    },
    {
      id: "settings",
      label: "Settings",
      value: settings.length,
      sub: `${maxAdminLimit} max admins`,
      link: "/dashboard/settings",
    },
  ];

  const contentRows = [
    { label: "Projects", value: projects.length, published: publishedProjects, link: "/dashboard/projects" },
    { label: "Certifications", value: certs.length, link: "/dashboard/certifications" },
    { label: "Education", value: education.length, link: "/dashboard/education" },
    { label: "Experience", value: experience.length, link: "/dashboard/experience" },
    { label: "Technologies", value: technologies.length, link: "/dashboard/technologies" },
    { label: "Community Moments", value: moments.length, link: "/dashboard/community-moments" },
    { label: "Pictorials", value: pictorials.length, link: "/dashboard/pictorials" },
    { label: "Social Links", value: socialLinks.length, link: "/dashboard/social-links" },
    { label: "Hero Skills", value: heroSkills.length, link: "/dashboard/hero-skills" },
  ];

  const quickActions = [
    { label: "Add Project", link: "/dashboard/projects" },
    { label: "Add Certification", link: "/dashboard/certifications" },
    { label: "Open Contact Inbox", link: "/dashboard/contact" },
    { label: "Review Downloads", link: "/dashboard/download-requests" },
    { label: "Manage Admins", link: "/dashboard/admins" },
    { label: "Security", link: "/dashboard/security" },
  ];

  return (
    <div className="ov-page">
      <div className="ov-header">
        <div className="ov-header-text">
          <h2>Welcome back, {firstName}</h2>
          <p className="ov-subtitle">{today} · Super Admin Overview</p>
        </div>
        <button
          className="ov-refresh-btn"
          onClick={() => load(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="ov-scroll">
        <div className="ov-stats-grid">
          {statCards.map((s) => (
            <div className="ov-stat-card" key={s.id}>
              <div className="ov-stat-head">
                <span className="ov-stat-label">{s.label}</span>
              </div>
              <div className="ov-stat-value">{s.value}</div>
              <div className="ov-stat-sub">{s.sub}</div>
              <button className="ov-stat-link" onClick={() => navigate(s.link)}>
                View
              </button>
            </div>
          ))}
        </div>

        <div className="ov-two-col">
          <div className="ov-col">
            <section className="ov-card">
              <div className="ov-card-head">
                <h3>Recent Activity</h3>
                <button className="ov-link-btn" onClick={() => navigate("/dashboard/logs")}>
                  View all
                </button>
              </div>
              {recentActivity.length === 0 ? (
                <div className="ov-card-empty">No activity yet.</div>
              ) : (
                <div className="ov-activity-list">
                  {recentActivity.map((a) => (
                    <div className="ov-activity-item" key={a.id}>
                      <div className="ov-activity-row1">
                        <span className={badgeClass(a.userType)}>
                          {badgeLabel(a.userType)}
                        </span>
                        <span className="ov-activity-action">{a.actionType}</span>
                      </div>
                      <div className="ov-activity-details">
                        {a.actionDetails || "No details"}
                      </div>
                      <div className="ov-activity-meta">
                        <span>{a.userIdentifier || "anonymous"}</span>
                        <span>{formatDate(a.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="ov-card">
              <div className="ov-card-head">
                <h3>Pending Contacts ({pendingContacts.length})</h3>
                <button className="ov-link-btn" onClick={() => navigate("/dashboard/contact")}>
                  Open Inbox
                </button>
              </div>
              {recentPendingContacts.length === 0 ? (
                <div className="ov-card-empty">No pending contacts. All caught up.</div>
              ) : (
                <div className="ov-contact-list">
                  {recentPendingContacts.map((c) => (
                    <div className="ov-contact-item" key={c.id}>
                      <div className="ov-contact-row1">
                        <span className="ov-contact-name">{c.name}</span>
                        <span className="ov-contact-channel">{c.contactMethod}</span>
                      </div>
                      <div className="ov-contact-email">{c.email}</div>
                      <p className="ov-contact-msg">{c.message}</p>
                      <span className="ov-contact-when">{formatDate(c.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="ov-col">
            <section className="ov-card">
              <div className="ov-card-head">
                <h3>Content Summary</h3>
              </div>
              <div className="ov-content-list">
                {contentRows.map((c) => (
                  <button
                    className="ov-content-row"
                    key={c.label}
                    onClick={() => navigate(c.link)}
                  >
                    <span className="ov-content-label">{c.label}</span>
                    <span className="ov-content-value">
                      {c.value}
                      {c.published !== undefined && (
                        <span className="ov-content-extra"> · {c.published} published</span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="ov-card">
              <div className="ov-card-head">
                <h3>Quick Actions</h3>
              </div>
              <div className="ov-quick-grid">
                {quickActions.map((a) => (
                  <button
                    className="ov-quick-btn"
                    key={a.label}
                    onClick={() => navigate(a.link)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="ov-card">
              <div className="ov-card-head">
                <h3>System Status</h3>
                <button className="ov-link-btn" onClick={() => navigate("/dashboard/settings")}>
                  Settings
                </button>
              </div>
              <div className="ov-status-list">
                <div className="ov-status-row">
                  <span className="ov-status-label">Site Title</span>
                  <span className="ov-status-value">
                    {settingsMap["site_title"] || "Not set"}
                  </span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Contact Email</span>
                  <span className="ov-status-value">
                    {settingsMap["contact_email"] || "Not set"}
                  </span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Contact Phone</span>
                  <span className="ov-status-value">
                    {settingsMap["contact_phone"] || "Not set"}
                  </span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Resume</span>
                  <span
                    className={`ov-status-value ${
                      resume && resumeFile ? "ov-ok" : "ov-warn"
                    }`}
                  >
                    {resume && resumeFile
                      ? `${resumeFile}${resume.isActive ? " · active" : " · inactive"}`
                      : "Not uploaded"}
                  </span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Max Admin Limit</span>
                  <span className="ov-status-value">{maxAdminLimit}</span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Maintenance Mode</span>
                  <span
                    className={`ov-status-value ${
                      settingsMap["maintenance_mode"] === "true" ? "ov-warn" : "ov-ok"
                    }`}
                  >
                    {settingsMap["maintenance_mode"] === "true" ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <div className="ov-status-row">
                  <span className="ov-status-label">Downloads Breakdown</span>
                  <span className="ov-status-value">
                    {pendingDownloads} pending · {approvedDownloads} approved ·{" "}
                    {rejectedDownloads} rejected · {usedDownloads} used
                  </span>
                </div>
                {topActivity.length > 0 && (
                  <div className="ov-status-row ov-status-row-stack">
                    <span className="ov-status-label">Top Actions</span>
                    <span className="ov-status-value">
                      {topActivity
                        .map((k) => `${k} (${activityBreakdown[k]})`)
                        .join(" · ")}
                    </span>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;