---
title: Glossary
tags:
  - help
  - reference
---

# Glossary

The words that this site and the Optimize modules use.

## Personalization

| Term | Meaning |
| :--- | :--- |
| **Audience** | A group of visitors. In most of the documentation it means any group you can describe with a Context. In Visitor Attributes it is also a type of configuration: a yes or no attribute for one segment or tag in a tool such as Mautic |
| **Condition Group** | A Canvas component with several variants and a Default. It shows the first variant that matches |
| **Conditional container** | A Canvas component with visibility rules. Inside a Condition Group it is a variant. On its own it shows or hides its content |
| **Context** | A named, reusable set of conditions, such as "Returning visitor", from Drupal's Context module |
| **Default** | What a Condition Group shows when no variant matches. New visitors and visitors without consent see it often, because little is known about them |
| **Rule** | One statement in a Conditional container: a Context, experiment version, segment or feature flag that is, or is not, active |
| **Flicker** | A page that first shows one version and then visibly changes to another. It happens when a script swaps the content. It doesn't when Drupal or the edge chooses |
| **Personalization** | Showing different content to different audiences, on the assumption that it suits them better. An experiment checks that assumption. See [the guide](../learn/how-personalization-works.md) |
| **Variant** | One of the versions in a Condition Group. In an experiment, also called a **version** or an **arm** |
| **Visibility provider** | What supplies the choices in a rule: Contexts, A/B tests, Mautic segments, or feature flags from GrowthBook or PostHog |

## Visitor data

| Term | Meaning |
| :--- | :--- |
| **Allowlist** | The values that Drupal records. Any other value becomes `other`, so a visitor can't fill your caches and reports with invented campaigns |
| **Consent mode** | How Drupal knows whether a visitor agreed: by asking a consent manager such as Klaro, or not needed. Until one is chosen, nothing is recorded |
| **First touch, latest touch** | The campaign that brought a visitor the first time, and the one that brought them most recently |
| **Readable cookie** | An optional second cookie that scripts can read, with only the attributes you allow. Rules evaluated in the browser need it |
| **Site parameter** | A visitor attribute of your own, read from the address, a cookie or a header, such as `?tier=vip` |
| **Unknown** | The value of an attribute that Drupal may not or can't know, most often because there is no consent |
| **Visitor attribute** | One fact about a visitor, such as the campaign, device or country. Not to be trusted for access control |

## Measurement

| Term | Meaning |
| :--- | :--- |
| **Attribution** | Crediting a conversion to the variants a visitor saw before it |
| **Bucketing** | Assigning a visitor to a version of an experiment. The same visitor always gets the same version |
| **Control** | The version that the others are compared with, usually the original |
| **Conversion** | Something you want visitors to do. Drupal counts form submissions, registrations and orders |
| **Exposure** | One time that a variant was shown. The documentation also calls it a view |
| **Guardrail** | A limit that pauses an experiment when it does harm |
| **Holdout** | Visitors who are kept out of an experiment, to compare with |
| **Multivariate test (MVT)** | A test of several changes at once, in every combination |
| **Sample mismatch (SRM)** | The traffic isn't divided over the versions as configured. The result can't be used until you know why |
| **Sink** | The part of an adapter that sends data to an external analytics tool |
| **Uplift** | How much better a version converts than the control, as a percentage |

## Statistics

The [guides](../learn/ab-testing-basics.md) explain these with examples.

| Term | Meaning |
| :--- | :--- |
| **A/A test** | A test in which both versions are the same. It shows whether the setup divides and counts visitors correctly |
| **A/B test** | A test that divides visitors at random over two versions, or more (**A/B/n**), to find out which one works better |
| **Bandit** | A test that moves visitors to the better version while it runs. A **contextual bandit** learns that for each kind of visitor. See [Bandits](../learn/advanced-testing.md#bandits) |
| **Baseline** | The share of visitors who convert now. In a multivariate test, also the combination that the others are compared with |
| **Bayesian** | A way to report results as a chance, such as "89% chance to win", with a **credible interval** |
| **Confidence interval** | The range in which the real difference probably lies. If it includes zero, the test hasn't shown a difference |
| **Correction for multiple comparisons** | A stricter limit when you compare several versions or metrics, because each comparison can give a false alarm. **Bonferroni**, **Holm** and **Benjamini-Hochberg** are methods for it |
| **CUPED** | A method that uses what visitors did before the test to remove noise, so the answer comes sooner. See [CUPED](../learn/advanced-testing.md#cuped) |
| **Directional** | A result that isn't reliable yet, because the planned visitors or days aren't reached |
| **Frequentist** | The classic way to report results, with a p-value and a confidence interval. Drupal uses it |
| **Guardrail metric** | A number that must not get worse during a test, such as refunds. Drupal watches a few with its guardrails. You watch the others |
| **Minimum detectable effect (MDE)** | The smallest improvement a test is planned to find. Half as large takes about four times the visitors |
| **Novelty and primacy effects** | Visitors use something more because it's new, or less because they aren't used to it. Both fade |
| **Peeking** | Deciding on a test before its planned end because it looks good. It produces false winners |
| **Power** | The chance that a test finds an improvement of the planned size, usually 80% |
| **Primary metric** | The one number that decides a test |
| **P-value** | How likely a difference at least this large would be if the versions were really the same. It isn't the chance that a version is better |
| **Selection bias** | A difference between groups that existed before they saw anything, such as the interest of people who clicked an email |
| **Sequential testing** | Statistics that stay valid when you look at a test early |
| **Significant** | Unlikely to be chance alone, usually with a p-value below 0.05. It doesn't mean large or important |
| **Simpson's paradox** | A version wins in every group and loses overall, or the reverse, because the groups are divided unevenly |

## Caching

| Term | Meaning |
| :--- | :--- |
| **Beacon** | A small request in which the browser reports the variant that it chose. It isn't sent for variants that Drupal or a Cloudflare Worker chose |
| **Browser, edge and server evaluation** | The three places where rules can be evaluated: a script in the browser, a Cloudflare Worker, or Drupal |
| **Cache context** | What a stored page depends on, such as the campaign. Drupal keeps a version for each value, so few values means a fast site |
| **Edge** | Servers of a CDN, close to the visitor |
| **Internal Page Cache** | Drupal's cache of complete pages, the same for all anonymous visitors |
| **Dynamic Page Cache** | Drupal's cache of the parts of a page that can be reused, in several versions |
| **Portable rule** | A rule that can be evaluated outside Drupal. The editor marks it **Edge-ready**. The opposite is **Server-only** |

## AI

| Term | Meaning |
| :--- | :--- |
| **Draft** | Changes in Canvas that aren't published, also called an auto-save. AI tools change pages only in a draft |
| **MCP** | Model Context Protocol: how an external AI program uses the tools of a site |
| **Tool** | One action that an AI agent can take, such as "list the Contexts". See the [tool reference](../ai-mcp/tool-reference.md) |
