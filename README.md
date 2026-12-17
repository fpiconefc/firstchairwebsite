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

`src/config/routes.js` holds the final URL of every planned page and the destination used until it is published. Unpublished solution pages (`/en/solutions/…`, `/es/soluciones/…`) currently open the matching solution on the Home with an overview and a Talk to an Expert action. Careers links to the bilingual design preview. About uses the current page on firstchairservices.com. Blog uses the Resources section. Customer Stories and the legal pages have no destination yet, so they are not rendered. After building a page, set `published: true` for its route. Every link that uses the route updates, including all Explore Revenue Cloud links.

Header and footer menus are configured in `src/config/navigation.js`. Labels are in the content files. See `docs/sanity-resources.md` for the planned Sanity integration of Resources.

## Before public launch

- Remove `noindex,nofollow` in `src/pages/home.js`.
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

## Careers design preview

Open `/en/careers/` or `/es/empleos/`. The build generates a shareable path for each illustrative role. The roles and team are in `src/content/positions.js`. Page copy and labels are in `src/content/careers-{en,es}.json`. Review the sample descriptions, benefits and interview steps before launch. The illustration is decorative and the team cards use initials, not attributed quotes.

This preview has no application endpoint, persistent storage, analytics integration or CMS. Test with dummy data. The form checks fields and the selected file locally. The check button never submits anything. Before accepting applications, replace the sample roles with confirmed openings, approve the privacy notice and connect a private application service with server-side validation, restricted file access and retention controls. Keep candidate data separate from any future public vacancy content in Sanity.
