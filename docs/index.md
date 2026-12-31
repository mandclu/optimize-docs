---
title: Drupal Optimize Documentation
tags:
  - overview
---

# Drupal Optimize Documentation

**Drupal Optimize** personalizes Drupal Canvas pages, tests variations and reports what works, inside Drupal. Editors choose which visitors see which version of a component. Drupal remembers only a few facts about a visitor, with their consent, and counts results without storing who they are.

You can start with one recipe and no outside service. Mautic audiences, evaluation at the CDN, multivariate tests, AI tools and connections to Google Analytics 4, GrowthBook, Matomo, Umami and PostHog are separate modules to add when you need them.

New here? Begin with [Getting started](getting-started.md). New to personalization or testing? Read [How personalization works in Drupal](learn/how-personalization-works.md) first. It needs no technical knowledge.

## Find your guide

| You want to | Read |
| :--- | :--- |
| **Install it and personalize a first page** | [Getting started](getting-started.md) |
| **Learn the ideas behind it, in plain language** | [How personalization works](learn/how-personalization-works.md), [Planning a campaign](learn/planning-a-campaign.md), [A/B testing basics](learn/ab-testing-basics.md), [Reading results](learn/reading-results.md), [Advanced testing](learn/advanced-testing.md), [Growing your program](learn/growing-your-program.md) |
| **Create variants and choose who sees them** | [Personalize a Canvas page](authoring/canvas-personalization.md), [Contexts and conditions](authoring/contexts.md) |
| **Choose recipes and configure a site** | [Recipes and installation](site-building/recipes-and-installation.md), [Visitor Attributes and Mautic](site-building/visitor-attributes-and-mautic.md), [GeoIP](site-building/geoip.md), [Token conditions](site-building/token-conditions.md) |
| **Meet privacy requirements** | [Consent and GDPR](privacy/consent-and-gdpr.md) |
| **Keep pages fast behind a CDN** | [Reverse proxies, Varnish and CDNs](edge-caching/reverse-proxies-and-cdns.md), [Portable Conditions and Cloudflare Workers](edge-caching/portable-conditions.md), [Analytics beacon](edge-caching/beacon-architecture.md) |
| **Run experiments and read reports** | [Condition Analytics and MVT](experimentation/analytics-and-mvt.md), [Choosing how conversions are attributed](experimentation/choosing-attribution.md), [Conversions with ECA](experimentation/eca-conversions.md) |
| **Send results to another tool** | [External adapters](experimentation/external-adapters.md) |
| **Work with an AI assistant** | [Use the AI assistant in Canvas](ai-mcp/canvas-assistant.md), [Connect an AI program over MCP](ai-mcp/connect-over-mcp.md), [Tool reference](ai-mcp/tool-reference.md) |
| **Get ideas for what to build** | [Use cases and playbooks](use-cases/index.md) |
| **Solve a problem or look up a word** | [Troubleshooting](help/troubleshooting.md), [Glossary](help/glossary.md) |
| **Evaluate or extend it** | [Architecture](overview/architecture.md), [Compatibility](overview/compatibility.md), [Architecture decisions](decisions/index.md), [Background research](background/index.md) |
| **Test it or contribute** | [Manual QA checkpoints](qa/checkpoints.md), [Releases and contributing](help/releases-and-contributing.md) |

## Three rules that never change

!!! danger "Security and privacy"
    1. **Never use personalization for access control.** Visitors can fake query strings, cookies and browser details, and can read rules that run in the browser. Never use them to protect content, grant roles or enforce a security boundary.
    2. **No consent, no storage.** Until you choose how consent works, nothing about a visitor is used or stored. When a consent tool manages it, values are stored only after the visitor agrees.
    3. **No personal data in analytics.** Condition Analytics keeps counts. It doesn't store IP addresses, browser user agents or visitor IDs. For the details, see [Architecture](overview/architecture.md#three-rules-that-never-change).

## Status words

Pages say how finished a feature is: **Available** is built, tested and supported. **Experimental** works, but depends on something unreleased or hasn't been proven in real use. **Planned** isn't built. The architecture page has the [known limitations](overview/architecture.md#known-limitations) and the [planned list](overview/architecture.md#planned).
