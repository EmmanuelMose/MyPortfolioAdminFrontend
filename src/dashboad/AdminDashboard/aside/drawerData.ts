export type DrawerData = {
  id: string;
  name: string;
  link: string;
  roles: ("super_admin" | "admin")[];
};

export const adminDrawerData: DrawerData[] = [
  {
    id: "overview",
    name: "Dashboard",
    link: "/dashboard/overview",
    roles: ["super_admin"],
  },
  {
    id: "chat",
    name: "Team Chat",
    link: "/dashboard/chat",
    roles: ["super_admin", "admin"],
  },
  {
    id: "admin-conversations",
    name: "Admin Conversations",
    link: "/dashboard/admin-conversations",
    roles: ["super_admin"],
  },
  {
    id: "admins",
    name: "Manage Admins",
    link: "/dashboard/admins",
    roles: ["super_admin"],
  },
  {
    id: "hero",
    name: "Hero Profile",
    link: "/dashboard/hero",
    roles: ["super_admin", "admin"],
  },
  {
    id: "hero-skills",
    name: "Hero Skills",
    link: "/dashboard/hero-skills",
    roles: ["super_admin", "admin"],
  },
  {
    id: "social-links",
    name: "Social Links",
    link: "/dashboard/social-links",
    roles: ["super_admin", "admin"],
  },
  {
    id: "experience",
    name: "Experience",
    link: "/dashboard/experience",
    roles: ["super_admin", "admin"],
  },
  {
    id: "projects",
    name: "Projects",
    link: "/dashboard/projects",
    roles: ["super_admin", "admin"],
  },
  {
    id: "certifications",
    name: "Certifications",
    link: "/dashboard/certifications",
    roles: ["super_admin", "admin"],
  },
  {
    id: "education",
    name: "Education",
    link: "/dashboard/education",
    roles: ["super_admin", "admin"],
  },
  {
    id: "technologies",
    name: "Technologies",
    link: "/dashboard/technologies",
    roles: ["super_admin", "admin"],
  },
  {
    id: "community-moments",
    name: "Community Moments",
    link: "/dashboard/community-moments",
    roles: ["super_admin", "admin"],
  },
  {
    id: "pictorials",
    name: "Pictorials",
    link: "/dashboard/pictorials",
    roles: ["super_admin", "admin"],
  },
  {
    id: "resume",
    name: "Resume",
    link: "/dashboard/resume",
    roles: ["super_admin", "admin"],
  },
  {
    id: "contact",
    name: "Contact Inbox",
    link: "/dashboard/contact",
    roles: ["super_admin", "admin"],
  },
  {
    id: "download-requests",
    name: "Download Requests",
    link: "/dashboard/download-requests",
    roles: ["super_admin", "admin"],
  },
  {
    id: "settings",
    name: "Settings",
    link: "/dashboard/settings",
    roles: ["super_admin"],
  },
  {
    id: "security",
    name: "Security",
    link: "/dashboard/security",
    roles: ["super_admin"],
  },
  {
    id: "logs",
    name: "Activity Logs",
    link: "/dashboard/logs",
    roles: ["super_admin"],
  },
];