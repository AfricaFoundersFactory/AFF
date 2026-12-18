export type DashboardNavItem = { href: string; key: string };
export type DashboardNavGroup = { key: string; items: DashboardNavItem[]; collapsible?: boolean };

// Purely data — consumed by both the sidebar and (later) breadcrumbs/search.
// Translation labels live under the `dashboard.nav` namespace, keyed by
// each item's `key`.
//
// R02/R03 doctrine: the founder sees a short, primary path (Accueil,
// Étapes, AFF Score, AFF Lab, AFF Mentor) by default. Everything else —
// Pitch Lab, Financials, Data Room, Experts, Investors, Pitch Live,
// Community, Resources, Opportunities, Analytics — is real and fully
// preserved, but lives under a single collapsible "Outils avancés" group
// so the founder is never confronted with a long administrative menu.
export const dashboardNavGroups: DashboardNavGroup[] = [
  {
    key: "workspace",
    items: [
      { href: "/dashboard", key: "commandCenter" },
      { href: "/dashboard/readiness/assessment", key: "steps" },
      { href: "/dashboard/readiness", key: "readiness" },
      { href: "/dashboard/readiness/assessment", key: "lab" },
      { href: "/mentor", key: "mentor" },
    ],
  },
  {
    key: "advanced",
    collapsible: true,
    items: [
      { href: "/dashboard/startup", key: "myStartup" },
      { href: "/dashboard/roadmap", key: "roadmap" },
      { href: "/dashboard/tasks", key: "tasks" },
      { href: "/dashboard/pitch", key: "pitchLab" },
      { href: "/dashboard/financials", key: "financials" },
      { href: "/dashboard/data-room", key: "dataRoom" },
      { href: "/dashboard/experts", key: "experts" },
      { href: "/dashboard/investors", key: "investors" },
      { href: "/dashboard/pitch-live", key: "pitchLive" },
      { href: "/dashboard/community", key: "community" },
      { href: "/dashboard/resources", key: "resources" },
      { href: "/dashboard/opportunities", key: "opportunities" },
      { href: "/dashboard/analytics", key: "analytics" },
    ],
  },
];

export const dashboardBottomNavItems: DashboardNavItem[] = [
  { href: "/dashboard/messages", key: "messages" },
  { href: "/dashboard/settings", key: "settings" },
  { href: "/dashboard/help", key: "help" },
];
