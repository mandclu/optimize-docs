---
title: Google Analytics 4
tags:
  - experimentation
  - ga4
---

# Google Analytics 4

**Status:** Available. Module: [`condition_analytics_ga4`](https://www.drupal.org/project/condition_analytics_ga4)

Sends variants, conversions and experiments to Google Analytics 4 (GA4). Read [External adapters](../external-adapters.md) first for what all adapters have in common.

## Prepare GA4

1. In Google Analytics, under **Admin**, open or create a **web data stream**. Copy its **Measurement ID** (`G-…`).
2. In the same stream, open **Measurement Protocol API secrets** and create one.
3. Under **Custom definitions**, create two **event-scoped** dimensions: `container_id` and `variant_id`. For experiments, add `experiment_id` and `variation_id`.

GA4 allows 50 event-scoped dimensions in a standard property. New ones apply only to data that comes in later, and can take a day or two to show up.

## Connect Drupal

```bash
composer require 'drupal/condition_analytics_ga4:^1.0@beta'
drush pm:install condition_analytics_ga4
```

Put the secret in `settings.php`:

```php
$config['condition_analytics_ga4.settings']['api_secret'] = getenv('GA4_API_SECRET') ?: '';
```

Then go to `/admin/config/services/condition-analytics/ga4`:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **Send events to GA4** | Off | Turns on sending from the server |
| **GA4 Measurement ID** | | `G-…` |
| **Measurement Protocol endpoint** | Google's | Only for a proxy of your own |
| **Enable 72-hour client_id / ga_session_id bridge** | On | See below |
| **Session bridge cookie TTL** | 72 hours | 72 is the maximum |
| **Load consent-gated gtag.js snippet** | Off | Turn on only if nothing else on the site loads Google's tag. It stays off if the Google Tag or Google Analytics module is set up |
| **HTTP request timeout** | 2 seconds | |

## What is sent

| Event | From | Parameters |
| :--- | :--- | :--- |
| `experiment_viewed` | Browser | `experiment_id`, `variation_id`, `is_holdout` |
| `personalization_exposure` | Server | `container_id`, `variant_id`, `is_fallback`, `count` |
| `personalization_conversion` | Server | `container_id`, `variant_id`, `entity_type`, `utm_campaign` |

`utm_campaign` is currently always empty.

The server's exposure events all belong to one made-up client, `condition_analytics.aggregate`. Leave it out of reports about users.

The rule that matched is never sent. It has too many different values: GA4 groups the rest under "(other)" when a dimension has more than about 500 values a day.

### The session bridge

An event from the server doesn't belong to a session unless it carries the visitor's GA4 IDs. After consent, a small script copies them from Google's tag into the cookie `ca_ga4_bridge`, so that Drupal can add them to conversions. It needs Google's tag on the page, directly or through Google Tag Manager.

!!! warning "The bridge doesn't reach the conversions yet"
    Conversions are sent when cron runs, and the visitor's cookie isn't available then. `personalization_conversion` therefore arrives with a random client ID and no session. To compare the versions of an experiment in GA4, use `experiment_viewed` with a key event that GA4 records in the browser, such as a form submission.

## Test it

1. Turn on **Attach `debug_mode` for GA4 DebugView**, and leave the validation endpoint off.
2. Open a page with a Condition Group in a private window, and give consent.
3. Run `drush cron`.
4. In GA4, open **Admin > DebugView**. `personalization_exposure` should appear.
5. Turn debug mode off again.

**Use Measurement Protocol validation endpoint (QA only)** makes Google check the events without recording them. Messages are logged on the `condition_analytics_ga4` channel. With it on, nothing reaches your reports.

## Limits

- Standard GA4 reports mix measured and estimated data for visitors who didn't consent to Google. Export to BigQuery if you need the events themselves.
- GA4 doesn't run the experiment. Drupal assigns the versions, or GrowthBook does.
