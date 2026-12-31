---
title: Umami
tags:
  - experimentation
  - umami
---

# Umami

**Status:** Available. Module: [`condition_analytics_umami`](https://www.drupal.org/project/condition_analytics_umami)

[Umami](https://umami.is/) is a small analytics tool without cookies. This module sends it your variants, conversions and experiments, and can add Umami's tracker to your pages. Read [External adapters](../external-adapters.md) first for what all adapters have in common.

## Connect Drupal

```bash
composer require 'drupal/condition_analytics_umami:^1.0@beta'
drush pm:install condition_analytics_umami
```

In Umami, add your website and copy its **Website ID**. Then go to `/admin/config/services/condition-analytics/umami`:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **Send events to Umami** | Off | Turns on sending from the server |
| **Umami Host URL** | | Where Drupal reaches Umami |
| **Umami Website ID** | | A UUID |
| **TRACKER_SCRIPT_NAME** | `insights.js` | The tracker's file name |
| **COLLECT_API_ENDPOINT** | `/telemetry/send` | The path that receives events |
| **Umami UI Base URL** | | Where a browser reaches Umami, for the tracker and the links in the leaderboard. Empty: the host URL is used for the tracker |
| **Attach consent-gated Umami tracker script** | On | Adds Umami's tracker to pages. If it is there already, it isn't added twice |
| **Enable debug logging** | Off | Logs each answer on the `condition_analytics_umami` channel |
| **HTTP timeout (seconds)** | 2 | |

!!! important "The two paths must match your Umami"
    The defaults in Drupal are not Umami's own. A standard Umami uses `script.js` and `/api/send`: enter those, or set the environment variables `TRACKER_SCRIPT_NAME` and `COLLECT_API_ENDPOINT` in Umami to Drupal's values. Different names make it less likely that an ad blocker stops them.

There is no secret to protect.

## What is sent

| Event | From | Data |
| :--- | :--- | :--- |
| `experiment_viewed` | Browser | `experiment_id`, `variation_id`, `is_holdout` |
| `condition_analytics_exposure` | Server | `container_id`, `variant_id`, `is_fallback`, `count` |
| `condition_analytics_conversion` | Server | `container_id`, `variant_id`, `entity_type`, `utm_campaign` |

`utm_campaign` is the visitor's first campaign, or empty.

Events from the server have the page `/`, and the host name that cron was called with: of the cron address, or the `--uri` of Drush.

!!! warning "Change the cron key after updating from 1.0.0-beta3 or older"
    Those releases sent the address of the cron request as the page. If your cron runs through its web address, Umami holds the site's cron key: look there for pages that start with `/cron/`. Then set a new key, for example with `drush state:set system.cron_key "$(openssl rand -hex 32)"`, and change the address in your scheduler. With Automated Cron, the page was that of the visitor who triggered cron.

## Visitors without consent

Umami sets no cookies, but the module still asks Condition Analytics first. By default nothing is sent for visitors without consent. If **Unconsented visitor telemetry policy** is set to **Cookieless aggregate counts only**, they are included in the totals from the server.

## Limits

Umami doesn't recognize a visitor who comes back another day. An experiment and a conversion can be connected only within one session. To decide A/B tests, use Drupal's leaderboard.
