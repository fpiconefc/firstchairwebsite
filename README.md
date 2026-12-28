# FirstChair Services website

Bilingual website for FirstChair Services. The Home is built as static HTML with native JavaScript modules for the interactive examples, navigation and canvas animation.

## Local development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The development server rebuilds after edits in `src/` or `public/`. Edit the source files and run `npm run validate` to build and verify the output.

| Path                                         | Purpose                                             |
| -------------------------------------------- | --------------------------------------------------- |
| `src/pages/`                                 | Page templates, metadata and section composition    |
| `src/config/`                                | Routes, temporary destinations, header and footer   |
| `src/components/`                            | Home sections, shared navigation, and illustrations |
| `src/content/en.json`, `src/content/es.json` | Localized website text                              |
| `src/styles/`                                | Stylesheets, brand rules and responsive layout      |
| `src/client/`                                | Browser interactions and calculation logic          |
| `public/`                                    | Local fonts, logos, and third-party notices         |
| `scripts/`                                   | Static build and local development server           |
| `tests/`                                     | Build and browser regression tests                  |
| `vercel.json`                                | Build command and output directory                  |

The build generates `dist/`. English is available at `/` and `/en/`, and Spanish at `/es/`. All three serve rendered HTML. The language selector also preserves filled contact fields and scenario settings during a session when JavaScript is available.

## Routes and temporary destinations

`src/config/routes.js` holds the final URL of every planned page and the destination used until it is published. Revenue Cloud, Nue.io and Salesforce CPQ have their own pages. The global Solutions menu, Home cards, and footer use the same destinations. The Nue.io partner logo also links to its localized page. CPQ Migration (`/en/solutions/salesforce-cpq-migration/`, `/es/soluciones/migracion-salesforce-cpq/`) has a dedicated page. A separate renewal example under the Home cards opens the original calculator. Careers links to the bilingual design preview. About uses the current page on firstchairservices.com. Blog uses the Resources section. Customer Stories and the legal pages have no destination yet, so they are not rendered. After building a page, set `published: true` for its route. Every link that uses the route updates, including all Explore Revenue Cloud links.

Header and footer menus are configured in `src/config/navigation.js`. Labels are in the content files. The header has two dropdowns, Solutions and Services. Each button controls its own panel, only one panel opens at a time, and on small screens both become accordions inside the menu. Footer service links go to each model's section on the Services page. Old Home links such as `/en/#staff-augmentation` still open the Home dialog. See `docs/sanity-resources.md` for the planned Sanity integration of Resources.

## Before public launch

- Remove `noindex,nofollow` in `src/pages/home.js`, `src/pages/revenue.js`, `src/pages/careers.js`, `src/pages/nue.js`, `src/pages/cpq.js`, `src/pages/migration.js`, `src/pages/quote-to-cash.js` and `src/pages/services.js`.
- Set `SITE_URL` in `src/config/routes.js` to the final domain. Canonical, hreflang, Open Graph and JSON-LD URLs use it.
- Add `robots.txt` and `sitemap.xml` with both languages and their hreflang alternates.
- Decide whether `/` redirects to `/en/` or keeps serving English with the `/en/` canonical.
- Publish the remaining solution, about, customer stories and legal pages, then update `routes.js`.
- Add an Open Graph image, connect the contact form to a real endpoint and register the site in Google Search Console and Bing Webmaster Tools.
- Measure Core Web Vitals on the final domain.

## Validation and deployment

```sh
npm run validate
npx playwright install chromium
npm run test:browser
```

The repository is linked to Vercel. Branch pushes create preview deployments and updates to `main` deploy to [firstchairwebsite.vercel.app](https://firstchairwebsite.vercel.app). The current release sets `noindex,nofollow`, and the contact section is a local demonstration. It previews the supplied values on the page. The public email link is available for contact.

The original V4 is recorded in commit `419fd83`. Font and map notices are in `public/licenses/`.

## Revenue Cloud

The static build also generates `/en/solutions/revenue-cloud/` and
`/es/soluciones/revenue-cloud/`. Update both `src/content/revenue-*.json` files
together. The header and footer are shared with Home. The English root still
serves the English Home. When changing indexing, check **both** page templates.

- **View Demo** uses `external.youtube` in `src/config/routes.js`. Set it to the
  confirmed HTTPS URL of FirstChair's YouTube channel or playlist and rebuild.
  Until then it opens the nine-step walkthrough on the same page.
- **Talk to an Expert** prepares an email to the public FirstChair address.
  Visitors send it themselves. This page has no API, CRM writes or paid services.
  The original Home form remains a local preview. A draft is not a lead.
- The two simulations are illustrative, before taxes. The license scenario
  shares Home pricing. Month 7 amendments take effect on the first day of the
  month, with six months remaining. Annual prepayment gets a separate charge.
  Renewal carries the revised quantity and discount, excluding initial setup.
  The usage example is independent. Neither simulation contacts Salesforce.
- Each interaction dispatches a `firstchair:analytics` CustomEvent and, if
  present, pushes the same detail to the site's dataLayer. No analytics SDK
  is installed. Events include `view_demo_click` (destination), `demo_started`
  and `demo_completed` (local walkthrough only), `billing_topic_selected`,
  `billing_model_selected`, `solution_service_selected`, `talk_to_expert_click`,
  `contact_form_started` and `email_draft_requested`. No form text is tracked.
  Do not infer YouTube viewing, sent email or lead creation from a click.
- Use `npm run validate` and `npm run test:browser`. Set `SCREENSHOTS` to an
  output directory for captures, or `BASE_URL` to an accessible deployment
  to check the same routes remotely.

## Nue.io

The build generates `/en/solutions/nue/` and `/es/soluciones/nue/` from
`src/pages/nue.js`. Sections are in `src/components/nue.js` and the simulator
markup in `src/components/nue-simulator.js`. The page reuses the Revenue Cloud
styles in `revenue.css` and adds `nue.css`.

- **Copy and translations**: `src/content/nue-en.json` and
  `src/content/nue-es.json`. Keep both files in step: the tests compare their
  structure with the rendered HTML and the FAQ JSON-LD. Product facts and their
  sources are listed in `docs/nue-sources.md`. Review them before changing
  claims about Nue or Revenue Cloud.
- **View Demo**: set `external.nueYoutube` in `src/config/routes.js` to the
  HTTPS URL of FirstChair's own Nue video or playlist, then rebuild. The link
  opens in a new tab. While it is `null`, the button scrolls to the simulator.
- **Simulator defaults and limits**: `fields` in `src/client/nue-math.js`.
  Calculations are in that file (integer cents, one half-up rounding per charge
  line) and the results markup in `src/client/nue-view.js`, shared by the build
  and the browser. Labels, notes and assumptions are in `simulator` in the
  content files. Update `tests/nue.test.js` when you change a default.
- **Contact form**: the form at `#contact` opens an email draft to
  info@firstchairservices.com with a Nue.io subject. The action and subject
  are in `inquiry()` in `src/components/nue.js` and the draft is built in
  `mountContact()` in `src/client/nue.js`. To use a real endpoint, change the
  form's `action` and the submit handler. There is no API, CRM or storage, and
  a draft is not a lead.
- **Analytics**: events use the same `firstchair:analytics` CustomEvent and
  dataLayer push with `solution: "nue"`. They never include names, emails,
  companies, free text or entered amounts.
- Use `npm run validate` and `npm run test:browser`.

## Salesforce CPQ

The build generates `/en/solutions/salesforce-cpq/` and
`/es/soluciones/salesforce-cpq/` from `src/pages/cpq.js`. Sections are in
`src/components/cpq.js`. The page reuses `revenue.css` and `nue.css` and adds
`cpq.css` (classes prefixed `cq-`). The Salesforce logo is the official file
in `public/images/partners/salesforce.svg`; there is no separate CPQ logo.

- **Copy and translations**: `src/content/cpq-en.json` and
  `src/content/cpq-es.json`. Keep both files in step: the tests compare their
  structure, word counts, the rendered HTML and the FAQ JSON-LD. Product facts
  and their sources are in `docs/salesforce-cpq-sources.md`. Check the
  Salesforce status page before changing what the page says about end of sale.
  The review date is shown in the Product Status section.
- **View Demo**: set `external.cpqYoutube` in `src/config/routes.js` to the
  HTTPS URL of FirstChair's own Salesforce CPQ video, then rebuild. Do not use
  third-party or Salesforce videos. While it is `null`, the button scrolls to
  the simulator.
- **Simulator and health check**: defaults, limits, illustrative prices,
  approval thresholds and health check rules are in `src/client/cpq-math.js`
  (integer cents and basis points, one half-up rounding per line). Results
  markup is in `src/client/cpq-view.js`, shared by the build and the browser.
  The browser code is `src/client/cpq.js`. Update `tests/cpq.test.js` when
  you change a default.
- **Contact form**: opens an email draft to info@firstchairservices.com, like
  the Nue.io page. The action is in `inquiry()` in `src/components/cpq.js` and
  the draft in `mountContact()` in `src/client/cpq.js`. There is no API, CRM or
  storage, a draft is not a lead, and no success message is shown. The health
  check adds an optional, editable summary to the form on request. Restarting
  clears that summary and keeps the visitor’s own message intact.
- **Analytics**: `firstchair:analytics` CustomEvent and dataLayer push with
  `solution: "salesforce-cpq"`: `cpq_demo_click`, `cpq_simulator_start`,
  `cpq_scenario_change`, `cpq_configuration_complete`,
  `cpq_health_check_start`, `cpq_health_check_complete` (counts only),
  `cpq_health_check_cta_click`, `cpq_service_cta_click`, `cpq_contact_start`,
  `cpq_contact_submit_attempt`, `cpq_migration_click`,
  `cpq_revenue_cloud_click` and `cpq_nue_click`. Events never include names,
  emails, companies, free text, entered amounts or individual answers.
- **CPQ Migration** links to the localized migration page.
- Use `npm run validate` and `npm run test:browser` (`tests/cpq-browser.js`).

## Careers design preview

Open `/en/careers/` or `/es/empleos/`. The build generates a shareable path for each illustrative role. The sample roles are in `src/content/positions.js`. Page copy and labels are in `src/content/careers-{en,es}.json`. Review the sample descriptions, benefits and interview steps before launch. The hero illustration is decorative.

This preview has no application endpoint, persistent storage, analytics integration or CMS. Test with dummy data. The form checks fields and the selected file locally. The check button never submits anything. Before accepting applications, replace the sample roles with confirmed openings, approve the privacy notice and connect a private application service with server-side validation, restricted file access and retention controls. Keep candidate data separate from any future public vacancy content in Sanity.


## Salesforce CPQ Migration

The build renders both locales from `src/content/migration-*.json`. Edit both languages together. The page links to official status, migration, coexistence and data architecture sources in `src/components/migration.js`. Review them before changing product claims. The 3–6 month range refers only to Salesforce’s typical Revenue Cloud Advanced project, and the sample discrepancy is illustrative.

The readiness guide in `src/client/migration-model.js` separates business need (highest of current obstacle and future goal) from complexity (sum of five implementation factors, moderate at 4, high at 7). These are editorial thresholds for orientation only. Visitors can opt into adding an editable summary to their email. The contact action opens a draft. No CRM connection, analytics SDK or tracking of form contents, monetary inputs or assessment answers is included.

Run `npm run validate` and `npm run test:browser` with Playwright Chromium installed, or set `CHROMIUM_EXECUTABLE` to a compatible Chromium binary. Set `SCREENSHOTS` to capture the desktop and mobile pages. Keep preview indexing disabled until launch.

## Salesforce Quote-to-Cash consulting

The process overview lives at `/en/solutions/quote-to-cash/` and `/es/soluciones/quote-to-cash/`. Maintain the two `src/content/quote-to-cash-*.json` files together. The shared Solutions menu, Home process section, footer and four technology pages link here. Keep product configuration and migration specifics on their respective pages.

The before/after transaction illustrates a dropped 10% discount on 100 licenses at USD 240 each. The eight-question self-assessment suggests up to three actions, prioritizing manual work, then partially connected steps in process order. The calculator multiplies monthly task counts by minutes per task, annualizes the workload and estimates the value of time freed at the chosen hourly rate and automation percentage. Actual savings depend on costs and how the time is used. These examples are illustrative.

All three tools run in the browser. Switching languages keeps in-progress answers, inputs and draft fields in memory. Sharing priorities is optional and editable. Contact opens an email draft. No CRM submission occurs. Analytics events exclude amounts, answers and contact data. Keep preview indexing disabled until launch.

## Salesforce Consulting Services

The engagement model page lives at `/en/services/` and `/es/servicios/` (`src/pages/services.js`, sections in `src/components/services-page.js`, styles in `src/styles/services.css`). Maintain the two `src/content/services-*.json` files together. Model names come from the site content files (`footer.links`), and every model fact on the page, in the Finder and in the comparison comes from `models.items`, so the page has one source for the four models. Each model has its own anchor (`#implementation`, `#project-augmentation`, `#staff-augmentation`, `#managed-services`). The Services menu, footer, Home services section and the commercial sections of the five solution pages link here.

The rules are pure functions in `src/client/services-model.js`:

- **Finder.** Each answer adds points to the models it supports: result sought ×3, daily direction and responsibility to hand over ×2, situation and continuity ×1. "Not sure" adds nothing. A model leading by more than one point is the recommendation. Within one point, both models are shown with a tie-break question. A top score under 5, or three or more "not sure" answers, is reported as not enough signal. Equal scores follow the stated result, so the first model is not a default, and continuity alone never swaps one clear result for another.
- **Comparison.** Two to four models; removing the second-to-last is refused with an explanation. Desktop starts with four, screens up to 760 px with Project and Staff Augmentation, and the Finder can select its two models.
- **Team Builder.** People is the head count; FTE is the sum of people × dedication ÷ 100, shown only when every selected profile has a dedication. Quantities are whole numbers from 0 to 10.

Tool summaries reach the contact message only when the visitor asks. A repeated request replaces the previous block if it is unchanged and otherwise adds only missing lines. Switching languages keeps answers, comparison, team and form fields in memory and translates unedited summaries. The form opens an email draft to info@firstchairservices.com or copies the message. Nothing is sent or stored, and analytics events carry no entered values. The examples are illustrative; the page shows no prices, availability or contract terms.

## Salesforce Staff Augmentation

The dedicated pages live at `/en/services/staff-augmentation/` and `/es/servicios/staff-augmentation/`. Keep `src/content/staff-en.json` and `src/content/staff-es.json` in sync. The Services index still compares engagement models. Its staff section and matching Finder result lead to the dedicated page. Links from solution pages can suggest a technology via a fixed anchor, and visitors can change that choice.

The explorer describes ten profiles. The five-question Role Finder scores the work, technology and project phase, considers the current team and uses autonomy to suggest a level. See `src/client/staff-model.js` for the rules and the sample team. The shared Services Team Builder adds seniority and specialization on this page. The example represents six people and five FTE. Profiles and deliverables illustrate requests, with availability to be confirmed separately.

Switching languages keeps in-progress selections and manual edits in memory. The contact form prepares a draft or copies a message. No request is submitted to a CRM. Keep indexing disabled until site launch. Run `npm run validate` and `npm run test:browser` to check both languages, interactive flows and navigation.

## Salesforce Managed Services

The dedicated EN and ES pages are `/en/services/managed-services/` and `/es/servicios/soporte-gestionado/`. Keep both `src/content/managed-*.json` files in sync with the keys in `src/client/managed-model.js`. Navigation, Home, Services, Staff Augmentation and five solutions link to this page. Fixed solution fragments suggest editable product selections.

- `#assessment` uses five answers to recommend ongoing support, transition, staff, a project, internal ownership or a review. Applying suggested tasks preserves prior choices. Incident counts never imply total monthly requests.
- `#workflow` follows an illustrative Revenue Cloud discount discrepancy through seven stages. The first corrected invoice is shown in a test environment before deployment.
- `#plan` lets visitors choose products, work and six requirements. The contact form receives an editable snapshot only on request. Changing languages preserves choices and manual edits in memory. Email drafts and copying are local actions. There is no CRM submission or guarantee of coverage, price or response times.

The prelaunch indexing policy remains in place. Run `npm run validate` and `npm run test:browser` for both languages.
