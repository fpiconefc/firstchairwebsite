import { arrow } from "./icons.js";
import { linkAttrs } from "../config/routes.js";

export function questions(r) {
  const f = r.faqTitles;
  const sources = [
    [
      "Revenue Cloud",
      "https://www.salesforce.com/sales/revenue-lifecycle-management/",
    ],
    [
      "Billing",
      "https://help.salesforce.com/s/articleView?id=ind.billing_overview.htm&amp;language=en_US&amp;type=5",
    ],
    [
      f.pricing,
      "https://www.salesforce.com/sales/revenue-lifecycle-management/revenue-optimization-pricing/",
    ],
    [f.migration, "https://www.salesforce.com/sales/cpq/migrations/"],
  ];
  return `<section class="wrap rc-block rc-faq" id="questions">
    <div><div class="tag">${f.tag}</div><h2>${f.title}</h2>
      <small>${f.docs}</small>
      ${sources.map(([title, url]) => `<a ${linkAttrs(url)}>${title} ${arrow}</a>`).join("")}
    </div>
    <div>${[f.choose, f.billing, f.services]
      .map(
        (group, i) =>
          `<h3>${group}</h3>${r.faqs
            .slice(i * 4, i * 4 + 4)
            .map(
              ([q, a]) =>
                `<details><summary>${q}</summary><p>${a}</p></details>`,
            )
            .join("")}`,
      )
      .join("")}</div>
  </section>`;
}

export function inquiry(r) {
  const l = r.lead;
  const select = (
    id,
    label,
    items,
    last,
  ) => `<label>${label}<select name="${id}" id="${id}">
    ${items.map(([name], i) => `<option value="${i}">${name}</option>`).join("")}
    <option value="" selected>${last}</option></select></label>`;
  return `<section id="contact"><div class="wrap rc-block rc-duo">
    <div><div class="tag">${l.tag}</div><h2>${l.title}</h2><p>${l.description}</p>
      <a class="rc-text" href="mailto:info@firstchairservices.com">info@firstchairservices.com ${arrow}</a></div>
    <form class="rc-inquiry" action="mailto:info@firstchairservices.com" method="post" enctype="text/plain">
      <small>Salesforce Revenue Cloud</small>
      <label>${l.name}<input name="name" autocomplete="name" required maxlength="80" pattern=".*\\S.*"></label>
      <label>${l.email}<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
      <label>${l.company}<input name="company" autocomplete="organization" maxlength="100"></label>
      ${select("interest", l.need, [...r.services, [l.erp]], l.unsure)}
      ${select("model", l.model, r.model, l.other)}
      <label>${l.details}<textarea name="details" rows="3" maxlength="500"></textarea></label>
      <button class="pill" type="submit">${l.prepare} ${arrow}</button><p class="rc-fine">${l.note}</p>
    </form>
  </div></section>`;
}
