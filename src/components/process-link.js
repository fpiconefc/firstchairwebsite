import { arrow } from "./icons.js";
import { href } from "../config/routes.js";

const questions = {
  revenue: [
    "How will Finance reconcile the order with your ERP?",
    "¿Cómo conciliará Finanzas el pedido con tu ERP?",
  ],
  nue: [
    "Who checks usage before the first invoice goes out?",
    "¿Quién valida el consumo antes de la primera factura?",
  ],
  cpq: [
    "Does the approved quote reach billing intact?",
    "¿La cotización aprobada llega a facturación sin cambios?",
  ],
  migration: [
    "Which handoffs should you review before switching systems?",
    "¿Qué pasos conviene revisar antes de cambiar de sistema?",
  ],
};

export function processLink(c, lang, page) {
  return `<aside class="qtc-related wrap"><strong>${questions[page][lang === "es" ? 1 : 0]}</strong>
 <a class="rc-text" href="${href("quoteToCash", lang)}">${c.solutions.overviewLink} ${arrow}</a></aside>`;
}

// Contextual link from a solution page's commercial section to the
// engagement model comparison on the Services page.
export function servicesLink(lang, platform) {
  const action = {
    revenueCloud: ["Request Revenue Cloud specialists", "Solicita especialistas en Revenue Cloud"],
    nue: ["Request Nue.io consultants", "Solicita consultores de Nue.io"],
    salesforceCpq: ["Request Salesforce CPQ specialists", "Solicita especialistas en Salesforce CPQ"],
    cpqMigration: ["Extend your migration team", "Amplía tu equipo de migración"],
    quoteToCash: ["Build your Quote-to-Cash team", "Arma tu equipo de Quote-to-Cash"],
  }[platform][lang === "es" ? 1 : 0];
  const label =
    lang === "es"
      ? "Compara las modalidades de trabajo con FirstChair"
      : "Compare FirstChair engagement models";
  return `<a class="rc-text" href="${href("services", lang)}#comparison" data-services-link>${label} ${arrow}</a><div><a class="rc-text" href="${href("staffAugmentation", lang)}#focus-${platform}">${action} ${arrow}</a></div><div><a class="rc-text" href="${href("managedServices", lang)}#support-${platform}">${lang === "es" ? "Planifica el soporte después del lanzamiento" : "Plan ongoing support after launch"} ${arrow}</a></div>`;
}
