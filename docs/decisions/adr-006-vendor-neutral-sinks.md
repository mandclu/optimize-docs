---
title: "ADR-006: Vendor-Neutral Analytics Sinks"
tags:
  - adr
  - condition_analytics
  - privacy
---

# ADR-006: Vendor-Neutral Analytics Sinks

**Status:** Accepted

## Context

Sites want exposures in the analytics tool they already use. The first version of `condition_analytics` had the code and settings for each vendor in the main module, and each adapter module replaced classes in it. Every site carried code for tools it didn't use, and a new vendor meant changing the main module.

There was also a problem with the data. Drupal sent exposures from cron without a visitor ID. The outside tool couldn't connect an exposure to a conversion. Storing each tool's visitor ID in a Drupal queue would have fixed that, but Condition Analytics promises not to store visitor IDs.

## Decision

**Each vendor lives in its own module.** `condition_analytics` defines a plugin type, the *analytics sink*, and knows nothing about vendors. An adapter module provides a plugin with the `#[AnalyticsSink]` attribute, its settings and its form.

**Exposures travel on two separate paths:**

- **From the browser, one for each visitor.** The tool's own tracker sends the exposure, after consent, and adds its own visitor ID. It reads the container and variant from the page. The ID goes from the browser to the tool and never through Drupal.
- **From Drupal, totals only.** Cron sends counts for each container and variant. Fields that could identify a person are removed first, whatever the plugin does.

### Alternatives considered

- **Keeping the vendors in the main module.** Simpler to install, but every vendor change would mean a release of the main module.
- **Storing vendor IDs in Drupal's queue.** Better data on ad-blocked browsers, at the price of the privacy promise.

## Consequences

- **A new vendor needs no change to `condition_analytics`.** See [External adapters](../experimentation/external-adapters.md).
- **An outside tool being down doesn't affect visitors.** Totals are sent from cron, and repeated failures are logged at most once every five minutes. Feature flags are the exception, always with a time limit. PostHog is asked while the page renders if a visitor's flag isn't cached. GrowthBook is asked for its feature definitions, once for all visitors, when the cached copy has expired.
- **The numbers differ between Drupal and the outside tool.** Ad blockers stop trackers, and a tracker sends nothing without consent. Drupal's own reports don't depend on trackers.
- **Totals have limits.** In Matomo, for example, a total counts as one impression.
- **Sites that used the first version keep their settings.** An update moves them to the adapter modules.
