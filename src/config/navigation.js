// The header dropdowns reuse the footer solution and service links. Labels live in src/content/*.json.
// `route` resolves through routes.js (plus an optional `hash` on that page); `href` is an in-page anchor.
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
    // Index first, then each model's section on the Services page. Old Home
    // deep links (/en/#staff-augmentation) still open the Home dialogs.
    links: [
      { key: "servicesIndex", route: "services" },
      { key: "implementation", route: "services", hash: "#implementation" },
      {
        key: "projectAugmentation",
        route: "services",
        hash: "#project-augmentation",
      },
      {
        key: "staffAugmentation",
        route: "services",
        hash: "#staff-augmentation",
      },
      { key: "managedServices", route: "services", hash: "#managed-services" },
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

// Anchor ids for the Home service dialogs and the Services page sections.
export const serviceIds = [
  "implementation",
  "project-augmentation",
  "staff-augmentation",
  "managed-services",
];
export const cloudIds = ["agentforce", "experience-cloud", "sales-cloud"];

// Services page tools, listed in the Services dropdown after the models.
export const serviceTools = [
  { key: "finder", hash: "#finder" },
  { key: "comparison", hash: "#comparison" },
  { key: "team", hash: "#team-builder" },
];
