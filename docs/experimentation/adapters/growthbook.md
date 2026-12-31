---
title: GrowthBook
tags:
  - experimentation
  - growthbook
---

# GrowthBook

**Status:** Available. Module: [`condition_analytics_growthbook`](https://www.drupal.org/project/condition_analytics_growthbook)

[GrowthBook](https://www.growthbook.io/) manages feature flags and experiments, and analyzes them with your own data. With this module, a GrowthBook feature can decide which variant of a Condition Group a visitor sees. Read [External adapters](../external-adapters.md) first for what all adapters have in common.

## Connect Drupal

```bash
composer require 'drupal/condition_analytics_growthbook:^1.0@beta'
drush pm:install condition_analytics_growthbook
```

Composer also installs GrowthBook's PHP SDK, version 3.

In GrowthBook, create an **SDK connection** for PHP and copy its client key (`sdk-…`). Put it in `settings.php`:

```php
$config['condition_analytics_growthbook.settings']['client_key'] = getenv('GROWTHBOOK_CLIENT_KEY') ?: '';
```

Then go to `/admin/config/services/condition-analytics/growthbook`:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **GrowthBook API Host** | | Where Drupal reads features. `https://cdn.growthbook.io` for GrowthBook Cloud |
| **PSR-16 feature cache TTL** | 60 seconds | How long features are cached. A change in GrowthBook takes this long to arrive |
| **HTTP request timeout** | 2 seconds | |
| **GrowthBook UI Base URL** | | For the links in the leaderboard. `https://app.growthbook.io` for the Cloud |
| **GrowthBook REST API Host** and **Key** | | Only for guardrails and the AI tools |
| **Default GrowthBook environment** | `production` | |
| **Send events to a tracking endpoint** | Off | See [Data for the statistics](#data-for-the-statistics) |

Flags and experiments work without a tracking endpoint.

## Show a variant by a feature

In the rule of a Conditional container, choose or type:

- `growthbook:<feature key>`: the container shows when the feature is on;
- `growthbook:<feature key>:<variation key>`: it shows when the visitor gets that variation or value.

Drupal evaluates the feature itself from its cached copy, so there is no request to GrowthBook per visitor. If GrowthBook can't be reached, visitors see Default.

Each visitor gets a random ID in the cookie `ca_gb_id`, for 30 days, after consent. Without consent the feature isn't evaluated and Default shows.

## Data for the statistics

GrowthBook calculates results from your analytics data, not from Drupal. It needs to know which visitor saw which variation.

- **With the [GA4](ga4.md) or [PostHog](posthog.md) adapter**, the browser sends `experiment_viewed` events with `experiment_id` and `variation_id` to that tool. Connect GrowthBook to its data, and define the metrics there on conversions that the tool records in the browser. This is the way to go for most sites.
- **The tracking endpoint** receives only totals and conversions, as JSON. Use it to check volumes in your own warehouse, not as GrowthBook's source of exposures.

## Switch a feature off when it does harm

A [guardrail](../analytics-and-mvt.md#guardrails) can pause an experiment. To switch off a GrowthBook feature at the same time, fill in **Linked GrowthBook feature flag ID** and **Linked GrowthBook environment** on the experiment's form.

This needs the REST API key. Give it the narrowest permissions possible: read access, and toggling features. If GrowthBook asks for a review first, the feature stays on, and Drupal's guardrail email says so.

## AI tools

The submodule `condition_analytics_growthbook_tools` lets an AI agent read features and results, create draft experiments and toggle features. See the [tool reference](../../ai-mcp/tool-reference.md).

## Try it locally with DDEV

```bash
ddev add-on get mandclu/ddev-growthbook
ddev restart
ddev growthbook
```

The last command opens GrowthBook in your browser. From Drupal, the API host is `http://growthbook:3100`, not `localhost`. The interface is at `https://<project>.ddev.site:3000`.
