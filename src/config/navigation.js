// The header dropdown reuses the footer solution links. Labels live in src/content/*.json.
// `route` resolves through routes.js; `href` is an in-page anchor.
// `explore` marks a solution link (index of the example it opens while its page is unpublished).
// `opens` marks an anchor whose target button opens a detail dialog.
export const headerLinks = [
  { key: "solutions", href: "#solutions" },
  { key: "services", href: "#services" },
  { key: "resources", href: "#resources" },
];

export const footerColumns = [
  {
    key: "why",
    links: [
      { key: "about", route: "about" },
      { key: "experience", href: "#experience" },
      { key: "partners", href: "#partners" },
      { key: "careers", route: "careers" },
    ],
  },
  {
    key: "solutions",
    links: [
      { key: "quoteToCash", route: "quoteToCash" },
      { key: "revenueCloud", route: "revenueCloud", explore: 0 },
      { key: "nue", route: "nue", explore: 1 },
      { key: "salesforceCpq", route: "salesforceCpq", explore: 2 },
      { key: "cpqMigration", route: "cpqMigration", explore: 3 },
      { key: "agentforce", href: "#agentforce", opens: true },
      { key: "experienceCloud", href: "#experience-cloud", opens: true },
      { key: "salesCloud", href: "#sales-cloud", opens: true },
    ],
  },
  {
    key: "services",
    links: [
      { key: "implementation", href: "#implementation", opens: true },
      {
        key: "projectAugmentation",
        href: "#project-augmentation",
        opens: true,
      },
      { key: "staffAugmentation", href: "#staff-augmentation", opens: true },
      { key: "managedServices", href: "#managed-services", opens: true },
    ],
  },
  {
    key: "resources",
    links: [
      { key: "blog", route: "blog" },
      { key: "customerStories", route: "customerStories" },
      { key: "faq", href: "#questions" },
      { key: "contact", href: "#contact" },
    ],
  },
];

export const legalLinks = ["privacy", "terms", "accessibility"];

// Anchor ids for the detail dialogs that footer links open.
export const serviceIds = [
  "implementation",
  "project-augmentation",
  "staff-augmentation",
  "managed-services",
];
export const cloudIds = ["agentforce", "experience-cloud", "sales-cloud"];
