---
title: PostHog
tags:
  - experimentation
  - posthog
---

# PostHog

**Status:** Available. Module: [`condition_analytics_posthog`](https://www.drupal.org/project/condition_analytics_posthog)

[PostHog](https://posthog.com/) combines product analytics, session replay and feature flags. This module sends it your variants, conversions and experiments, and PostHog's flags can decide which variant a visitor sees. Read [External adapters](../external-adapters.md) first for what all adapters have in common.

## Connect Drupal

```bash
composer require 'drupal/condition_analytics_posthog:^1.0@beta'
drush pm:install condition_analytics_posthog
```

Copy the **Project API key** (`phc_…`) from PostHog's project settings into `settings.php`:

```php
$config['condition_analytics_posthog.settings']['project_api_key'] = getenv('POSTHOG_API_KEY') ?: '';
```

Then go to `/admin/config/services/condition-analytics/posthog`. Sending, the tracker and the flags are three separate options, all off at first:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **Send events to PostHog** | Off | Turns on sending from the server |
| **PostHog Host URL** | `https://us.i.posthog.com` | Use `https://eu.i.posthog.com` for the EU, or your own |
| **Attach consent-gated client-side PostHog tracker** | Off | Adds PostHog's script, about 57 kB, after consent. Needed for experiment events from the browser |
| **Enable PostHog feature-flag visibility provider** | Off | Lets flags decide which variant shows |
| **Feature-flag cache TTL (seconds)** | 300 | How long a visitor's flags are cached |
| **PostHog UI Base URL** | | For the links in the leaderboard, such as `https://us.posthog.com/project/12345` |
| **HTTP timeout (seconds)** | 2 | |

PostHog is only ever used with consent. There is no option to count visitors without it.

## What is sent

| Event | From | Properties |
| :--- | :--- | :--- |
| `experiment_viewed` | Browser | `experiment_id`, `variation_id`, `is_holdout` |
| `condition_analytics_exposure` | Server | `container_id`, `variant_id`, `is_fallback`, `count` |
| `condition_analytics_conversion` | Server | `container_id`, `variant_id`, `entity_type`, `is_holdout`, `segments` |

The server's exposure events all belong to one made-up person, `condition-analytics-aggregate`. Leave it out of reports about people.

!!! warning "Conversions aren't linked to the visitor yet"
    Conversions are sent when cron runs, and the visitor's cookie isn't available then. With a consent manager they all arrive under the ID `drupal-anonymous`. If the site needs no consent, each arrives under a new random ID. To compare the versions of an experiment in PostHog, use `experiment_viewed` with a conversion that PostHog's tracker records itself.

## Show a variant by a feature flag

PostHog recognizes a visitor by a random ID in the cookie `ca_ph_id`, set after consent for 90 days.

With the visibility provider on, use one of these in the rule of a Conditional container:

- `posthog:<flag key>`: the container shows when the flag is on;
- `posthog:<flag key>:<variant>`: it shows when the visitor gets that variant.

!!! note "This one can slow a page down"
    The first time a visitor needs a flag, Drupal asks PostHog while it builds the page. The answer is cached, and the request is given up after the timeout: the visitor then sees Default.

Because a visitor could change their cookie to cause many requests, Drupal allows 120 lookups per hour for each IP address. Raise that if many visitors share one, such as in a large office:

```bash
drush config:set condition_analytics_posthog.settings decide_rate_limit 300
```

Behind a CDN or reverse proxy, configure Drupal's reverse proxy settings. Otherwise all visitors seem to have the same address, and most of them soon see Default.
