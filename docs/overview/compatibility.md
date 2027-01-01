---
title: Compatibility
tags:
  - overview
  - site-building
---

# Compatibility

*Checked on January 1, 2027.*

This page separates two things. **Declared** is what a project's release says it supports, and what Composer enforces. **Tested** is what the Optimize modules were actually run with. A version that is declared but not tested may well work.

In short: use **Drupal 11.4 or later**, **PHP 8.3 or later** and **Canvas 1.12 or later**. Drupal 11 is recommended. **Drupal 12 can be installed, but is untested**, and consent through Klaro needs a release candidate there. The AI tools, the Mautic recipe and the demo recipes don't support it yet. See [Drupal 12](#drupal-12).

## Platform

| | Declared | Tested |
| :--- | :--- | :--- |
| **Drupal core** | 11.4 or later, and 12 | 11.5.1. Nothing has been run on Drupal 12. |
| **PHP** | 8.3 or later | 8.4 |
| **MySQL or MariaDB** | What Drupal core supports | MariaDB, with all automated tests |
| **PostgreSQL** | What Drupal core supports | PostgreSQL 16, with the kernel tests only |
| **SQLite** | What Drupal core supports | With the kernel tests only |
| **Site templates and profiles** | Any | The Standard and Minimal profiles, and a test setup that imitates Drupal CMS with its Blank template |

Kernel tests cover the code that uses the database. They don't cover browsing the site.

## Optimize modules

All of them are beta releases, and all declare Drupal `^11.4 || ^12`.

| Module | Latest release |
| :--- | :--- |
| [Canvas Conditional Container](https://www.drupal.org/project/canvas_conditional_container) | 1.0.0-beta9 |
| [Visitor Attributes](https://www.drupal.org/project/visitor_attributes) | 1.0.0-beta6 |
| [Visitor Attributes GeoIP](https://www.drupal.org/project/visitor_attributes_geoip) | 1.0.0-beta2 |
| [Visitor Attributes Mautic](https://www.drupal.org/project/visitor_attributes_mautic) | 1.0.0-beta4 |
| [Condition Analytics](https://www.drupal.org/project/condition_analytics) | 1.0.0-beta6 |
| [Condition Analytics MVT](https://www.drupal.org/project/condition_analytics_mvt) | 1.0.0-beta5 |
| Condition Analytics [GA4](https://www.drupal.org/project/condition_analytics_ga4), [PostHog](https://www.drupal.org/project/condition_analytics_posthog), [Umami](https://www.drupal.org/project/condition_analytics_umami) | 1.0.0-beta4 |
| [Condition Analytics Matomo](https://www.drupal.org/project/condition_analytics_matomo) | 1.0.0-beta3 |
| [Condition Analytics GrowthBook](https://www.drupal.org/project/condition_analytics_growthbook) | 1.0.0-beta2 |
| [Portable Conditions](https://www.drupal.org/project/portable_conditions) | 1.0.0-beta4 |

## Modules they build on

"Needed" is the version the Optimize modules or recipes require. "Drupal 12" says whether that project has a release that declares it.

| Project | Needed for | Needed | Tested | Drupal 12 |
| :--- | :--- | :--- | :--- | :--- |
| [Canvas](https://www.drupal.org/project/canvas) | Everything | `^1.12` | A development version of 1.x, with [one unreleased change](#canvas) | Yes, 1.14 |
| [Context](https://www.drupal.org/project/context) | Rules | `^5.0`; `^5.1@beta` with the recipes or Portable Conditions | 5.1.0-beta1 | Yes |
| [Charts](https://www.drupal.org/project/charts) | Reports | `^5.2` | 5.2.4 | Yes |
| [Klaro](https://www.drupal.org/project/klaro) | Consent | `^3.1` | 3.1.2 | Only in 3.2.0 release candidates |
| [ECA](https://www.drupal.org/project/eca) | Conversions | `^3.1.8` | 3.1.12 | Yes |
| [Webform](https://www.drupal.org/project/webform) | Form conversions (optional) | None set | 6.3.2 | No |
| [Drupal Commerce](https://www.drupal.org/project/commerce) | Order conversions (optional) | None set | 3.4.2 | Only in 4.0.0 alphas |
| [Token Conditions](https://www.drupal.org/project/token_conditions) | [Rules on tokens](../site-building/token-conditions.md) (optional) | None set | 2.0.x development version | Yes, development version only |
| [Condition Query](https://www.drupal.org/project/condition_query) | Rules on the query string (optional) | None set | 8.x-1.5 | No |

### Canvas

Canvas 1.14 needs Drupal 11.4.8 or later. Canvas Conditional Container was developed against Canvas 1.12, 1.13 and 1.14.

The latest test run used a development version of Canvas with an unreleased change that lets part of a page vary by visitor. With a released Canvas, a page with a visitor rule varies as a whole. Everything else works the same.

## Integrations

The automated tests use stand-ins for these services. They check what the modules send and how they handle answers and failures. They don't prove that a given version of the service accepts it, so try your own setup before going live.

| Integration | Needs | Tested | Drupal 12 |
| :--- | :--- | :--- | :--- |
| **Mautic** | Mautic 7.2 or later; [Mautic Audiences](https://www.drupal.org/project/mautic_audiences) `^1.4`; [Advanced Mautic Integration](https://www.drupal.org/project/advanced_mautic_integration) `^1.7` | Mautic Audiences 1.4.0, Advanced Mautic Integration 1.7.0 | Yes |
| **MaxMind databases** | `geoip2/geoip2` `^3`, and a Country, City or Enterprise database | Library 3.5.0 | Yes |
| **Google Analytics 4** | A GA4 property | Stand-in | Yes |
| **GrowthBook** | `growthbook/growthbook` `^3.0.1` | Library 3.1.0 | Yes |
| **Matomo** | A Matomo server. The [Matomo](https://www.drupal.org/project/matomo) module is optional | Matomo module 1.26.0 | Yes, but the Matomo module doesn't declare it |
| **Umami** | An Umami server or Umami Cloud | Stand-in | Yes |
| **PostHog** | PostHog Cloud or your own server | Stand-in | Yes |
| **Cloudflare Workers** | A Cloudflare account; `jwadhams/json-logic-php` `^1.5` | The Worker's own tests in Node.js, and Wrangler on a local machine; not a deployed Worker | Yes |
| **Redis,** for the [fast beacon](../edge-caching/beacon-architecture.md) | The PHP Redis extension | In the local test setup | Yes |

### AI tools

| Project | Tested | Drupal 12 |
| :--- | :--- | :--- |
| [Tool API](https://www.drupal.org/project/tool) | 1.0.0-rc1 | No |
| [Canvas Tools](https://www.drupal.org/project/canvas_tools) | 1.0.0-beta3 | No |
| [AI](https://www.drupal.org/project/ai) | 1.6.0 | Yes |
| [AI Agents](https://www.drupal.org/project/ai_agents) | 1.3.6 | Only in 1.4.0-rc1 |
| [AI Context](https://www.drupal.org/project/ai_context) | 1.0.0 | No |
| [MCP Server](https://www.drupal.org/project/mcp_server) | 2.0.0-beta10 | Yes |
| [MCP Server Tool Bridge](https://www.drupal.org/project/mcp_server_tool_bridge) | 1.0.0-beta7 | Yes |

## Drupal 12

The Optimize modules declare Drupal 12, and their code avoids what Drupal 12 removes. Composer accepts the main setup on Drupal 12.0.1, but that only shows that the versions fit together. **No Optimize module has been run on Drupal 12,** so try it on a test site first.

| What you want | On Drupal 12 | Waiting for |
| :--- | :--- | :--- |
| Conditional containers, Visitor Attributes and Condition Analytics, without Klaro | Installable, not tested | Nothing |
| Consent through Klaro, the `optimize` recipe, and the recipes for location, analytics, experiments and edge caching | Installable with a Klaro 3.2 release candidate, not tested. Composer chooses it if the project [allows beta releases](../getting-started.md#1-allow-beta-releases). | A stable Klaro 3.2 |
| Visitor Attributes Mautic, without Klaro or its AI tools | Installable, not tested | Nothing |
| The `optimize_mautic` recipe, which installs AI tools | Not possible | Tool API |
| The AI tools (`*_tools` submodules) and `optimize_ai` | Not possible | Tool API, Canvas Tools, AI Context, and a stable AI Agents 1.4 |
| The demo recipes | Not possible | Klaro, Webform and the Haven theme |

## Optional and experimental

- **BigPipe Sessionless** has no release for Drupal 11. See [BigPipe Sessionless](../edge-caching/big-pipe-sessionless.md).
- **Token Conditions** has only a development version for Drupal 11. See [Token conditions](../site-building/token-conditions.md).

## Check your own site

```bash
composer show 'drupal/*'
```

To see what blocks an upgrade to Drupal 12, ask Composer:

```bash
composer why-not drupal/core 12.0.1
```
