# Salesforce CPQ page: sources and review notes

Internal reference for `/en/solutions/salesforce-cpq/` and `/es/soluciones/salesforce-cpq/`. It is not part of the build.

**Last reviewed:** 2026-12-17. Review the product status before every release that touches this page, and at least every quarter. Salesforce can change the status page at any time.

## Product status

| Source | Title | Read | Supports | Used in |
| --- | --- | --- | --- | --- |
| https://help.salesforce.com/s/articleView?id=release-notes.rn_revenue.htm&language=en_US&release=262&type=5 | Salesforce Summer ’26 Release Notes, Revenue Management | 2026-12-17 | Salesforce identifies Revenue Cloud as Agentforce Revenue Management and notes that both names may appear in documentation. | Product development |
| https://www.salesforce.com/sales/cpq/end-of-life/ | Salesforce CPQ Not End of Life: What End of Sales Means (dated July 10, 2026) | 2026-12-17 | "End of sale, not end of life". Existing customers can keep using Salesforce CPQ, buy additional users, renew licenses and receive support and critical fixes. No forced migration. No end-of-life date announced. CPQ is in a maintenance phase with no new features, and investment has moved to Revenue Cloud Advanced, described as the successor. | Status section, FAQ 1–4, comparison row "Long-term platform evolution" |
| https://help.salesforce.com/s/articleView?id=sales.cpq_master.htm&language=en_US | Salesforce CPQ (Help) | 2026-12-17 | The managed package stays available, there is no new feature development, support continues under the contract, and customers can add user licenses and renew. | Status cards, FAQ 3 |
| https://www.salesforce.com/sales/cpq/ | Salesforce CPQ | 2026-12-17 | Consistent with the status page. | Status section |
| https://www.salesforce.com/sales/cpq/migrations/ | Salesforce CPQ migrations | 2026-12-17 | Salesforce's migration resources for Revenue Cloud; consistent with the status page. | FAQ 4, FAQ sources, comparison |

No end-of-sale or end-of-support date is published on these pages. The page does not show one, does not say customers must migrate, and does not create urgency.

## Product behavior

| Source | Supports | Used in |
| --- | --- | --- |
| https://resources.docs.salesforce.com/rel1/doc/en-us/static/pdf/salesforce_cpq_help_doc.pdf (Salesforce CPQ help, PDF) | Price waterfall order (original, list, special, prorate multiplier, regular, customer, partner, net); volume schedules before term schedules; cost plus markup takes precedence over contracted price; Non-Discountable product setting; channel discounts; product rule types and evaluation events; pricing methods; Range and Slab discount schedules; contracting, amendments and renewals; Renewal Pricing Method (Same, List, Uplift); MDQ segments; Large Quote Threshold, Quote Batch Size, Calculate Immediately, asynchronous calculation and the Quote Calculator Plugin | Simulator (waterfall, configuration, amendment), capabilities, lifecycle, FAQ 5–8 |
| https://trailhead.salesforce.com/content/learn/modules/discounting-tools-in-salesforce-cpq | Discount types and the order they apply in | Waterfall stage texts |
| https://trailhead.salesforce.com/content/learn/modules/price-rules-in-salesforce-cpq | Price rules and calculation events | Capabilities (pricing), FAQ 6, FAQ sources |
| https://trailhead.salesforce.com/content/learn/modules/product-rules-in-salesforce-cpq | Validation, alert, selection and filter rules | Configuration scenario, capabilities, FAQ 6 |
| https://trailhead.salesforce.com/content/learn/modules/pricing-methods-for-salesforce-cpq | List, cost, block and percent of total pricing | Capabilities (pricing) |
| https://trailhead.salesforce.com/content/learn/modules/subscription-pricing-in-salesforce-cpq | Subscription terms and proration | Amendment scenario, lifecycle |
| https://trailhead.salesforce.com/content/learn/modules/contract-amendments-with-salesforce-cpq | Amendment opportunity and quote, co-termination | Amendment scenario, lifecycle, FAQ 8 |
| https://trailhead.salesforce.com/content/learn/modules/advanced-approvals-for-admins | Advanced Approvals: rules, conditions, chains, smart approvals, dynamic approvers | Capabilities (approvals), approval scenario rules |
| https://help.salesforce.com/s/articleView?id=ind.billing_overview.htm&language=en_US&type=5 | Salesforce Billing is an add-on package that requires Salesforce CPQ | Integrations (billing) |

## Revenue Cloud and Nue.io

The comparison uses the Revenue Cloud sources and the Nue facts already reviewed in `docs/nue-sources.md` (same date). Revenue Cloud and Revenue Cloud Advanced are the names used. The product status section also identifies Agentforce Revenue Management as the name used for Revenue Cloud in Salesforce release notes. This applies to Revenue Cloud, not to the Salesforce CPQ managed package.

## Illustrative content

All simulator prices (USD 400 and 600 per license, USD 120 Advanced Analytics, 15% Premium Support, USD 2,500 implementation, USD 100 storage), the 500-license selection rule, the approval thresholds (10%, 20%, 30%) and the volume tiers are invented for the example. They are labelled as illustrative and are not Salesforce prices or defaults. The health check is a self-assessment with fixed rules in `src/client/cpq-math.js`.

## Limits and unverified items

- Advanced Approvals is a separately installed package (namespace `sbaa__`) that uses permission set licenses. Whether it is included with a given CPQ licence was not confirmed, so the page marks it as an add-on and does not state pricing.
- "Conditional approvals" is not an official term. The page uses "dynamic approvers".
- MuleSoft and CLM products are not described in the CPQ documentation. The integrations section presents them as options that connect through vendor apps, middleware or custom work, and the note says FirstChair claims no vendor certifications.
- Asynchronous calculation is enabled through Salesforce Support. The page does not describe it as a setting customers switch on themselves.
- No customer names, results, certifications or statistics are used. FirstChair has no YouTube video for this page yet: `external.cpqYoutube` is `null` and View Demo scrolls to the simulator.
