# Nue.io page: sources and review notes

Internal reference for `/en/solutions/nue/` and `/es/soluciones/nue/`. It is not part of the build.

**Last reviewed:** 2026-12-17. Review again before changing product claims, and at least every quarter.

A private Nue knowledge-center export (dated 2026-12-09) was also used as a technical reference. It is not stored in this repository and must not be published. Every public claim on the page was checked against the public pages below.

## Nue sources

| Topic | Source | Used for |
| --- | --- | --- |
| Platform overview | https://www.nue.io/platform/ | Product, CPQ, lifecycle, billing and collections modules |
| Nue CPQ in Salesforce | https://www.nue.io/resources/articles/nue-cpq-salesforce-native/ | Managed package on standard Salesforce quote and order objects |
| Usage and credits | https://www.nue.io/usage-and-credits/ | Usage rating, credit burndown, commitments, rollover |
| Credits and commits | https://rev.nue.io/credits-and-commits | Credit pools, commitments, shortfall billed at the end of the period |
| Billing | https://www.nue.io/billing/ | Invoices, credit memos, payments, collections |
| Integrations | https://www.nue.io/integrations/ | NetSuite, QuickBooks, Stripe, Stripe Tax, Avalara, Anrok, DocuSign, RightRev, Metronome, Sphere, Sigma, Snowflake |
| NetSuite | https://www.nue.io/solutions/nue-for-netsuite/, https://www.nue.io/how-nue-works/netsuite-integration/ | Two-way sync of customers, items, sales orders, invoices, credit memos and payments |
| Avalara | https://www.nue.io/how-nue-works/avalara-elr-integration/ | Tax calculation and e-invoicing (ELR) |
| Lifecycle Manager | https://www.nue.io/lifecycle-manager/ | Upsells, downsells, co-terming, renewals, cancellations |

`docs.nue.io` now requires a login, so the page links to the public nue.io pages instead. The following documentation pages were consulted while they were readable. Use them to recheck details, not as public links: `nue-on-salesforce`, `nue-on-salesforce-setup-and-configuration-guide`, `data-storage-and-synchronization`, `usage-accelerator-overview`, `credits-and-commits`, `multiple-credit-pools`, `netsuite-integration`, `stripe-integration`, `e-sign-order-forms-with-docusign`, `docusign-integration-via-docusign-gen` and `apex-global-methods-and-services`.

## Salesforce sources

| Topic | Source | Used for |
| --- | --- | --- |
| Revenue Cloud | https://www.salesforce.com/sales/revenue-lifecycle-management/ | Components and positioning |
| Revenue Cloud pricing | https://www.salesforce.com/sales/revenue-lifecycle-management/pricing/ | Usage selling included in Growth and Advanced; Invoice Management available for purchase with Advanced |
| Revenue Cloud Billing | https://www.salesforce.com/sales/revenue-cloud-billing/ | Usage rating, invoicing, payments, collections, digital wallet with prepaid, virtual-currency and rollover models |
| Salesforce CPQ end of sale | https://www.salesforce.com/sales/cpq/end-of-life/ | End of sale for new customers, not end of life; no forced migration |
| Trailhead | https://trailhead.salesforce.com/content/learn/modules/revenue-lifecycle-management-foundations/explore-revenue-lifecycle-management, https://trailhead.salesforce.com/content/learn/modules/billing-basics-in-revenue-cloud/get-started-with-billing-revenue-cloud | Revenue Cloud components and billing basics |

`help.salesforce.com` (rendered with JavaScript) and `developer.salesforce.com` (HTTP 403) could not be read during the review.

## Verified facts used on the page

- Nue CPQ is a managed package in Salesforce that uses standard quote and order objects. Billing, usage rating and credit balances run on Nue's cloud platform and sync with Salesforce. The setup guide lists Sales Cloud Enterprise Edition as a requirement.
- Nue CPQ is a different product from Salesforce CPQ. The page never treats them as the same.
- Usage Accelerator rates consumption loaded by file or API. Nue can also receive pre-rated usage, for example from Metronome. **Real-time Metering is in private beta** and is labeled that way.
- Credit burndown, commitments with shortfall billed at the end of the period, one-time credits, multiple credit pools and rollover policies (full, partial or time-limited).
- Payments through Nue Collections on Stripe (card and ACH) or Stripe Invoicing. Tax and e-invoicing through Avalara. E-signature through DocuSign. ASC 606 revenue recognition through RightRev.
- nue.io now brands itself as "nue.ai". The logo in `public/images/partners/nue.svg` reads "nue ai". The page keeps the name "Nue.io", which the company still uses.

## Not claimed

- No FirstChair certification or Certified Nue Partner status. No verifiable public evidence was found.
- No Nue AppExchange listing could be verified, so the page does not mention one.
- No customers, testimonials, case studies, improvement percentages, implementation timelines or license prices.
- Simulator amounts are fictional and in USD before taxes. They illustrate commercial models, not Nue license prices. The rollover difference is not presented as a guaranteed saving.
- Nue's YouTube channel belongs to Nue, so it is not used for View Demo. `external.nueYoutube` stays `null` until FirstChair has its own video.
