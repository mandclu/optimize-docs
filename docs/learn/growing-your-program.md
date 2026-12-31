---
title: Growing your program
tags:
  - learn
  - overview
---

# Growing your program

*For site owners and team leads who want personalization and testing to become a habit.*

One test rarely changes a site. The gain comes from repeating the same steps, and from remembering what you learned.

## The loop

1. **Observe, and write down a hypothesis.** Look for a problem that visitors really have: a page where many leave, a form that few finish, a variant that nobody sees. Name the audience, the change, one primary metric, and two or three guardrails with their limits.
2. **Check before launch.** Calculate the number of visitors, with your real consent rate. Test the page with and without consent. Make sure that every campaign value is allowed. The [campaign checklist](planning-a-campaign.md#before-you-publish) helps.
3. **Monitor with discipline.** In the first days, look only for things that are broken: a sample mismatch, too many visitors who see the Default, a guardrail. Don't change the split or the rules. Don't stop because one version is ahead, unless you use [sequential statistics](advanced-testing.md#sequential-testing).
4. **Read the result.** Go through the [checklist for winners](reading-results.md#before-you-call-it-a-winner) with someone who didn't design the change.
5. **Ship, clean up and write it down.** Make the winner the normal version of the page, and remove the test. Pages with forgotten variants become hard to maintain. Then record the outcome.

### Keep an archive

Record every test, including those that lost or showed nothing. Otherwise somebody will [run the same dead idea again](https://www.crazyegg.com/blog/ab-testing-metrics/) next year. A shared page or spreadsheet is enough. An invented example:

| Field | Example |
| :--- | :--- |
| Hypothesis | A two-step form gives 15% more completed forms |
| Page, audience and dates | `/get-involved`, all visitors, 2 to 29 March |
| Visitors | 48,900, of whom 61% agreed and took part |
| Result | +9%, likely between −2% and +20%: undecided |
| Decision, and by whom | Keep the old form (Sam). Next: fewer questions |
| What we learned | Visitors stop at the phone number, whatever the length |

Drupal deletes its counts after 90 days unless you change that, though a running A/B test keeps its own. Save the numbers when a test ends. The reports have export buttons.

## Four stages

You don't need GrowthBook, Mautic and Cloudflare in the first month. The stages below borrow their names from the [Experimentation Growth Model](https://gojko.net/knowledge-base/experimentation-growth-model/), which describes how organizations learn to experiment: crawl, walk, run, fly. What belongs in each stage is our suggestion for Drupal.

| Stage | Add in Drupal | What you do | Ready for the next stage when |
| :--- | :--- | :--- | :--- |
| **1. Crawl:** first personalized pages | Conditional containers, visitor attributes, consent and reports. The [`optimize` recipe](../site-building/recipes-and-installation.md#optimize) installs these | Personalize two or three landing pages by campaign, returning visitor or country. Watch the Default and the conversions | Visitors can find the consent dialog. Editors build variants without help. The site is as fast as before |
| **2. Walk:** A/B tests | The built-in A/B tests, and if you want, one [analytics tool](../experimentation/external-adapters.md) | One test at a time, with bold changes that could bring 15 to 20%. Test a personalized banner [inside its audience](advanced-testing.md#testing-inside-a-personalized-audience) | Tests run as planned, for two weeks or more. Nobody stops them early. The archive is up to date |
| **3. Run:** behavior and better statistics | [Mautic audiences](../site-building/visitor-attributes-and-mautic.md#mautic), [GrowthBook](../experimentation/adapters/growthbook.md) | Personalize on what visitors did over several visits, such as registering for a webinar. Use CUPED or sequential testing where they fit | Marketers manage their own segments. Tests answer questions sooner |
| **4. Fly:** scale | [Rules at the edge](../edge-caching/portable-conditions.md), [multivariate tests](../experimentation/analytics-and-mvt.md#multivariate-tests) on very busy pages, [AI tools](../ai-mcp/canvas-assistant.md) | Personalize pages that a CDN stores. Let an assistant draft variants, which people review and publish | There is no next stage. Keep the loop going |

These are advice, not requirements. The AI tools, for example, can be useful from the first stage. Many sites never need stage 4, and a site with little traffic can do very well at stage 1.

!!! note "Check the status first"
    All Optimize modules are beta releases, which Drupal's security team doesn't cover, and the recipes aren't on Drupal.org yet. See [Compatibility](../overview/compatibility.md) and [Releases and contributing](../help/releases-and-contributing.md).

## Try it in Drupal

- [Getting started](../getting-started.md): the first stage, in one page.
- [Recipes and installation](../site-building/recipes-and-installation.md): what each addition brings.
- [Use cases](../use-cases/index.md): ideas for the next round of the loop.

**Back to the start:** [How personalization works in Drupal](how-personalization-works.md)

## Further reading

- [Experimentation growth](https://research.chalmers.se/en/publication/508698): the research behind the four stages, by Aleksander Fabijan and others.
- [Three key checklists](https://exp-platform.com/Documents/2019%20FabijanDmitrievOlssonBoschVermeerLewis_Three-Key-Checklists_ICSE_SEIP.pdf) for trustworthy experiments: before, during and after a test (PDF).
- [Glossary](../help/glossary.md): the words used in these guides.
