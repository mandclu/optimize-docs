---
title: How personalization works in Drupal
tags:
  - learn
  - overview
---

# How personalization works in Drupal

*For site owners, marketers and site builders who are new to personalization. No code.*

## What changes

You are probably used to pages that are the same for everyone. You assemble a layout, place blocks with simple rules such as the path or the user's role, and Drupal or a CDN serves the same stored page to thousands of visitors.

Personalization breaks that habit. Two anonymous visitors who open the same address may need to see different headlines, banners or calls to action. That raises three questions:

- **What do we know about this visitor**, and are we allowed to know it?
- **Which version fits**, and what do we show when we don't know?
- **How does the page stay fast**, if it's no longer the same for everyone?

Many tools answer them in the visitor's browser: the page loads in its general form, and a script then swaps in the winning version. Visitors may see the page flicker as the content changes, and the targeting rules are there for anyone to read. Drupal Optimize decides on the server by default. The visitor's browser receives only the version that was chosen.

## From a visit to a result

```mermaid
flowchart LR
  visit["Visitor opens<br>a page"] --> consent{"Consent?"}
  consent -->|yes| known["Remembered facts:<br>campaign, country,<br>returning visitor"]
  consent -->|no| little["Only what this<br>request shows"]
  known --> rules["Rules, checked<br>from top to bottom"]
  little --> rules
  rules -->|first match| variant["Variant"]
  rules -->|no match| fallback["Default"]
  variant --> report["Counts in<br>the reports"]
  fallback --> report
```

*A page with one personalized section. Visitors without consent are left out of the reports, unless you choose to count them without a cookie.*

Four parts each do one job:

1. **Consent and visitor facts.** Visitor Attributes remembers a few facts, such as the campaign that brought the visitor, after they agree.
2. **Rules.** A *Context* gives a set of conditions a name, such as "Spring campaign visitors".
3. **Variants.** In Drupal Canvas, a *Condition Group* holds several versions of a section, in order of priority. It shows the first one that matches, or the *Default*.
4. **Measurement.** Condition Analytics counts which version was shown and what visitors did next.

You don't need everything on day one. Start with a few rules on a few landing pages. Add A/B tests, Mautic audiences, evaluation at the CDN or an outside analytics tool when your traffic and your team justify them. [Growing your program](growing-your-program.md) suggests an order, and [Architecture](../overview/architecture.md) lists every module and its status.

## Why caching matters

A cache keeps a finished copy of a page, so that the next visitor gets it at once. Drupal has two:

- **Internal Page Cache** keeps one copy per address for all anonymous visitors. It's the fastest, and it can't give two visitors different banners.
- **Dynamic Page Cache** keeps the parts of a page, in several versions. It can hold one version for `utm_campaign=spring`, one for `utm_campaign=summer` and one for everyone else.

So the number of versions matters. Three campaigns make three versions, and nearly every visitor finds one ready. A value that differs for each visitor would make as many versions as visitors, and the cache would be useless. This is one reason why Drupal records only the values that you allow.

A page with a rule about the visitor skips Internal Page Cache, and a CDN may not store it. Dynamic Page Cache still works.

!!! tip "Keep visitor rules out of the header and footer"
    They are on every page, so one rule there takes the whole site out of Internal Page Cache. Personalize specific landing pages first.

## Three places to decide

If a busy page has to be personalized *and* stored in full, the decision can move. This is a choice for each container, and it needs an extra module.

| Where | What happens | The trade-off |
| :--- | :--- | :--- |
| **Server** (default) | Drupal chooses while it builds the page | Works with every rule. No flicker, and nothing hidden in the page. The page can't be stored as a whole. |
| **Browser** | Every version is in the stored page, and a script shows one | The page can be stored. Visitors can read all versions and rules in the source. |
| **Edge** | A Cloudflare Worker chooses, before the request reaches Drupal | Fast, and nothing hidden in the page. A technical setup, for sites behind Cloudflare. |

Browser and edge work only with some rules. A/B tests, for example, are always decided on the server. If a fact is missing in the browser, the visitor sees the Default. At the edge, Drupal decides instead. [Portable Conditions](../edge-caching/portable-conditions.md) has the details.

Most sites should start with the server, and change that only for a page where it proves too slow.

## Three rules that never change

These are the same three rules as on the [home page](../index.md#three-rules-that-never-change), with the reasons behind them. [Architecture](../overview/architecture.md#three-rules-that-never-change) has the technical details.

### 1. Never use personalization for access control

Visitors control their own links, cookies and browser details. Anyone can add `?utm_campaign=vip` to an address.

Never use a personalization rule to hide confidential content, give someone a role, get past a paywall or skip a step in the checkout. Personalization decides which *public* experience fits best. Drupal's permissions decide who may see what. The OWASP [Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) explains why that check belongs on the server.

This isn't theoretical: in September 2026 an [access bypass in Smart Content](https://www.drupal.org/sa-contrib-2026-190), another personalization module for Drupal, had to be fixed. Any tool that chooses content can have such a flaw, so nothing you show with it should need protecting.

### 2. No consent, no storage

Nothing about a visitor is used or stored until an administrator chooses how consent works. With a consent tool such as [Klaro](https://klaro.org/), visitor facts are stored only after the visitor agrees.

Check that visitors can actually say yes. Klaro shows no dialog by default, and Drupal CMS offers only a **My privacy settings** link in the footer. If nobody finds it, almost everyone sees the Default. [Consent and GDPR](../privacy/consent-and-gdpr.md) describes what is stored and for how long.

### 3. No personal data in analytics

Drupal's reports are counts. They have no IP addresses, browser details or visitor IDs.

Campaign values are limited too. An administrator lists the ones that may be recorded, and anything else becomes `other`. A name or an email address that someone put in a link therefore isn't recorded as a campaign.

## Try it in Drupal

- [Getting started](../getting-started.md): install it, and personalize a first page.
- [Personalize a Canvas page](../authoring/canvas-personalization.md): Condition Groups, rules, and what the editor shows.
- [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md): read this before you put a cache in front of the site.

**Next guide:** [Planning a personalization campaign](planning-a-campaign.md)

## Further reading

- [CNIL: Use analytics on your websites and applications](https://www.cnil.fr/en/sheet-ndeg16-use-analytics-your-websites-and-applications): how the French regulator looks at consent for audience measurement.
- [Glossary](../help/glossary.md): the words used in these guides.
