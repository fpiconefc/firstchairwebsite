// Single source of truth for every destination that will become a page.
// While `published` is false, links use `fallback`. A null fallback hides the link.
// To launch a page, build it at the `en`/`es` path and set `published: true`.
export const SITE_URL = "https://firstchairwebsite.vercel.app";

export const external = {
  youtube: null, // Official FirstChair channel or Revenue Cloud playlist, once confirmed
  // FirstChair's own Nue.io video or playlist (HTTPS), once confirmed. Kept separate
  // from `youtube` so the Revenue Cloud video is never reused. While null, View Demo
  // on the Nue page scrolls to the interactive simulator.
  nueYoutube: null,
  // FirstChair's own Salesforce CPQ video (HTTPS), once confirmed. Never a third-party
  // or Salesforce-owned video. While null, View Demo on the Salesforce CPQ page
  // scrolls to the interactive simulator.
  cpqYoutube: null,
  careers: "https://www.firstchairservices.com/about-4",
  about: "https://www.firstchairservices.com/about-1",
  appExchange:
    "https://appexchange.salesforce.com/appxListingDetail?listingId=a0NHu00000slvEIMAY",
  linkedin: "https://www.linkedin.com/company/firstchair-services",
};

export const routes = {
  quoteToCash: {
    published: true,
    en: "/en/solutions/quote-to-cash/",
    es: "/es/soluciones/quote-to-cash/",
    fallback: "#process",
  },
  revenueCloud: {
    published: true,
    en: "/en/solutions/revenue-cloud/",
    es: "/es/soluciones/revenue-cloud/",
    fallback: "#revenue-cloud",
  },
  nue: {
    published: true,
    en: "/en/solutions/nue/",
    es: "/es/soluciones/nue/",
    fallback: "#nue",
  },
  salesforceCpq: {
    published: true,
    en: "/en/solutions/salesforce-cpq/",
    es: "/es/soluciones/salesforce-cpq/",
    fallback: "#salesforce-cpq",
  },
  cpqMigration: {
    published: true,
    en: "/en/solutions/salesforce-cpq-migration/",
    es: "/es/soluciones/migracion-salesforce-cpq/",
    fallback: "#cpq-migration",
  },
  managedServices: {
    published: true,
    en: "/en/services/managed-services/",
    es: "/es/servicios/soporte-gestionado/",
    fallback: "#managed-services",
  },
  staffAugmentation: {
    published: true,
    en: "/en/services/staff-augmentation/",
    es: "/es/servicios/staff-augmentation/",
    fallback: "#staff-augmentation",
  },
  services: {
    published: true,
    en: "/en/services/",
    es: "/es/servicios/",
    fallback: "#services",
  },
  careers: {
    published: true,
    en: "/en/careers/",
    es: "/es/empleos/",
    fallback: external.careers,
  },
  about: {
    published: false,
    en: "/en/about/",
    es: "/es/nosotros/",
    fallback: external.about,
  },
  blog: {
    published: false,
    en: "/en/blog/",
    es: "/es/blog/",
    fallback: "#resources",
  },
  customerStories: {
    published: false,
    en: "/en/customer-stories/",
    es: "/es/casos-de-exito/",
    fallback: null,
  },
  privacy: {
    published: false,
    en: "/en/privacy-policy/",
    es: "/es/politica-de-privacidad/",
    fallback: null,
  },
  terms: {
    published: false,
    en: "/en/terms-of-use/",
    es: "/es/terminos-de-uso/",
    fallback: null,
  },
  accessibility: {
    published: false,
    en: "/en/accessibility/",
    es: "/es/accesibilidad/",
    fallback: null,
  },
};

// Order matches the solution cards and calculators.
export const solutionRoutes = [
  "revenueCloud",
  "nue",
  "salesforceCpq",
  "cpqMigration",
];

export function href(key, lang) {
  const route = routes[key];
  if (!route) throw new Error(`Unknown route: ${key}`);
  return route.published ? route[lang] : route.fallback;
}

export const isExternal = (url) => /^https?:\/\//.test(url);

// Attributes for any configured link: external destinations open in a new tab.
export function linkAttrs(url) {
  return isExternal(url)
    ? `href="${url}" target="_blank" rel="noopener"`
    : `href="${url}"`;
}
