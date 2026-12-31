---
title: Matomo
tags:
  - experimentation
  - matomo
---

# Matomo

**Status:** Available. Module: [`condition_analytics_matomo`](https://www.drupal.org/project/condition_analytics_matomo)

Shows your variants in Matomo's **Content Tracking** report, and your experiments as events. It works with Matomo On-Premise and Matomo Cloud. Read [External adapters](../external-adapters.md) first for what all adapters have in common.

## Connect Drupal

```bash
composer require 'drupal/condition_analytics_matomo:^1.0@beta'
drush pm:install condition_analytics_matomo
```

For events from the browser, also install the [Matomo Analytics](https://www.drupal.org/project/matomo) module, which puts Matomo's tracker on the page. Without it, only the server sends data.

Then go to `/admin/config/services/condition-analytics/matomo`:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **Send events to Matomo** | Off | Turns on sending from the server |
| **Matomo tracking endpoint URL** | | Ends in `/matomo.php` |
| **Matomo Site ID** | | The number of the site in Matomo |
| **Matomo API auth token (token_auth)** | | Optional. Keep it in `settings.php` or a Key |
| **Align with Matomo cookieless 24-hour config_id mode** | On | See [Visitors without consent](#visitors-without-consent) |
| **Emit Content Interaction (c_i) on conversions** | On | Shows a conversion as an interaction with the variant |
| **Visit Custom Dimension ID** for `container_id` and `variant_id` | 0 (off) | The numbers of two dimensions with the scope *Visit*, if you create them in Matomo |
| **Matomo UI Base URL** | | For the links in the leaderboard |
| **Include paid Heatmaps & Form Analytics deep links** | Off | Turn on if your Matomo has those plugins |
| **HTTP request timeout** | 2 seconds | |

## What is sent

| In Matomo | From | Content |
| :--- | :--- | :--- |
| Event `Experiment` | Browser | The experiment as the action, the version as the name |
| Content impression | Server | The Condition Group as the content name, the variant as the piece, the matched rule as the target |
| Event `ConditionAnalytics`, `Conversion` | Server | The group, the variant and the kind of conversion |

!!! warning "Don't read volumes from content impressions"
    A content impression can't carry a number. The server sends one for each total, not one per view, so Matomo shows fewer than there were. Read the volumes from Drupal's leaderboard.

The module doesn't use Matomo's paid A/B Testing plugin.

## Visitors without consent

By default nothing is sent for them. To count them without cookies, both of these must be set:

1. in Condition Analytics, **Unconsented visitor telemetry policy** is **Cookieless aggregate counts only**;
2. in this module, **Align with Matomo cookieless 24-hour config_id mode** is on.

The Matomo Analytics module's tracker is then told not to use cookies for these visitors. If they aren't to be counted, its tracker is removed from the page.

## Try it locally with DDEV

```bash
ddev add-on get mandclu/ddev-matomo
ddev restart
ddev matomo
```

From Drupal, the endpoint is `http://matomo/matomo.php`. The interface is at `https://<project>.ddev.site:3004`.
