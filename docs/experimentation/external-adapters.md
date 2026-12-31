---
title: External adapters
tags:
  - experimentation
  - ga4
  - growthbook
  - matomo
  - umami
  - posthog
---

# External adapters

**Status:** Available

Condition Analytics keeps its results in Drupal and sends nothing elsewhere. An adapter is a separate module that also reports to a tool you already use. Install only the ones you need. You can use more than one.

| | [GA4](adapters/ga4.md) | [GrowthBook](adapters/growthbook.md) | [Matomo](adapters/matomo.md) | [Umami](adapters/umami.md) | [PostHog](adapters/posthog.md) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Choose it for** | Seeing variants beside your other Google Analytics data | Feature flags and advanced statistics | Self-hosted analytics with content reports | Small, cookieless analytics | Feature flags with product analytics |
| **Can decide which variant shows** | No | Yes | No | No | Yes |
| **Reports each visitor's experiments** | Yes, from the browser | Through the GA4 or PostHog adapter | Yes, from the browser | Yes, from the browser | Yes, from the browser |
| **Can count visitors without consent** | No | No | Optional | Optional | No |
| **Needs a secret** | API secret | Client key; REST key for guardrails | Optional token | No | Project API key |
| **Own cookie** | `ca_ga4_bridge` | `ca_gb_id` | None | None | `ca_ph_id` |
| **Hosting** | Google | Cloud or your own | Cloud or your own | Cloud or your own | Cloud or your own |
| **Recipe** | `optimize_ga4` | `optimize_growthbook` | `optimize_matomo` | `optimize_umami` | `optimize_posthog` |

Not sure? Start without an adapter. The [leaderboard in Drupal](analytics-and-mvt.md#read-the-reports) is enough to run A/B tests.

## What all adapters do

They send data in two ways:

- **From the visitor's browser,** after consent: one event per experiment shown, with the visitor ID that the tool itself uses. These are the events to analyze experiments with.
- **From the server, when cron runs:** totals of how often each variant was shown, and conversions. The totals aren't linked to a visitor: use them to check volumes, never to calculate conversion rates. A conversion goes to GA4 and PostHog with the ID that the tool gave the visitor, if there is one.

They also have in common:

- **Off by default.** Each has a checkbox to turn on sending, on its own settings page under `/admin/config/services/condition-analytics/`.
- **Consent.** Without it nothing is sent, unless the table says that counting is optional and you choose it. When a visitor withdraws consent, the tracking on the page stops and the adapter's cookie is deleted. Consent is that of Visitor Attributes: see [Consent and GDPR](../privacy/consent-and-gdpr.md).
- **No personal data.** IP addresses, user agents and email addresses are never sent by the server, and Drupal keeps the tool's visitor ID only with a conversion that waits for cron, for a visitor who agreed.
- **Failures don't break pages.** They are logged on the `condition_analytics` channel, at most once every five minutes.
- **Links.** The GrowthBook, Matomo, Umami and PostHog adapters add a column to the leaderboard with links to the tool.

!!! note "Update the adapters together with Condition Analytics"
    Up to Condition Analytics 1.0.0-beta5, and the GA4 and PostHog adapters 1.0.0-beta3, a conversion from the server had no visitor ID or a wrong one, no campaign, and an order counted when its cart was created. Update Condition Analytics first, then the adapters. Leave conversions from before the update out of reports by user or by campaign.

!!! warning "Known problem: Umami gets the address of the cron request"
    If cron runs through its web address, Umami's events have that address as their page, and it contains the site's cron key. Run cron with Drush instead. If someone else hosts your Umami, change the cron key afterwards.

## Keep secrets out of configuration

Exported configuration usually ends up in a Git repository. Put a secret in `settings.php` instead:

```php
$config['condition_analytics_ga4.settings']['api_secret'] = getenv('GA4_API_SECRET') ?: '';
```

Or install the [Key](https://www.drupal.org/project/key) module and choose a key on the adapter's settings page. The status report warns about a secret that is still in configuration.

A setting in `settings.php` takes precedence. The settings page shows it, but can't change it.

## Nothing arrives?

1. Run cron. Events from the server wait in a queue until it does.
2. Give consent in a private window, and look at a page with a published Condition Group.
3. Check that sending is turned on and that the status report shows no problem.
4. Look at **Reports > Recent log messages** for the type `condition_analytics`.
