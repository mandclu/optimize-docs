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

## Caching

| Term | Meaning |
| :--- | :--- |
| **Beacon** | A small request in which the browser reports the variant that it chose. It isn't sent for variants that Drupal or a Cloudflare Worker chose |
| **Browser, edge and server evaluation** | The three places where rules can be evaluated: a script in the browser, a Cloudflare Worker, or Drupal |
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
