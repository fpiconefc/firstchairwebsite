# Connecting Resources to Sanity

The Resources section renders each entry with `resourceCard(item, index, copy)` in `src/components/resources.js`. The card only needs plain fields, so entries can come from Sanity instead of `src/content/*.json` without changing the markup or the approved design.

## Current content

`resources.items` in `src/content/en.json` and `src/content/es.json` holds the two approved decision guides. Each item has `slug`, `title` and `body`. An optional `category` replaces the section label ("Decision guide" / "Guía de selección") on the card.

## Proposed `article` schema

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | Required. Shown on the card and as the page H1. |
| `slug` | slug | Required, unique per language. Used as the card id and URL. |
| `language` | string (`en` / `es`) | Use `@sanity/document-internationalization` to link translations. |
| `question` | string | The main question the article answers. |
| `answer` | text | Direct 40–60 word answer shown first (AEO). |
| `excerpt` | text | Card and listing summary. Can replace the current `body`. |
| `content` | Portable Text | Full article. |
| `category` | reference | For example Decision guide. |
| `topics` | array of references | Revenue Cloud, Salesforce CPQ, Nue.io, staffing models, etc. |
| `author` | reference | Person with name, role and profile URL. |
| `publishedAt` | datetime | Required to publish. |
| `updatedAt` | datetime | Shown when content changes. |
| `mainImage` | image + `alt` | `alt` required. |
| `seoTitle` | string | ≤ 60 characters. |
| `metaDescription` | text | ≤ 155 characters. |
| `sources` | array of `{title, url}` | Cited references. |
| `relatedSolutions` | array of strings | Keys from `src/config/routes.js` (`revenueCloud`, `nue`, `salesforceCpq`, `cpqMigration`). |
| `cta` | object `{label, target}` | Contextual CTA, for example contact with a preselected product. |
| `status` | string | `draft`, `review` or `published`. Only `published` entries are rendered. |

## Next iteration

1. Create the Sanity project and dataset, and add the schema above.
2. At build time, query published articles for each language with GROQ (for example `*[_type == "article" && language == $lang && status == "published"] | order(publishedAt desc)[0...2]`) and map each result to `{ slug, title, body: excerpt, category }`.
3. Pass the mapped list to `resources()` instead of `copy.resources.items`. Keep the JSON items as a fallback if the request fails.
4. Generate article pages at `/en/blog/<slug>/` and `/es/blog/<slug>/`, set `routes.blog.published` to `true` in `src/config/routes.js`, and change the card to link to the article.
5. Add `Article` structured data only on published article pages, using the visible author and dates.
6. Trigger a Vercel deploy hook from a Sanity webhook when an article is published.
