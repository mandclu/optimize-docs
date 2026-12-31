---
title: "ADR-008: Asynchronous Mautic Lookup"
tags:
  - adr
  - visitor_attributes_mautic
  - performance
---

# ADR-008: Asynchronous Mautic Lookup

**Status:** Accepted

## Context

A rule such as "visitor is in the segment VIP" needs an answer from Mautic. Drupal keeps answers for a while, but for a new visitor nothing is stored yet.

At first, Drupal asked Mautic while it rendered the page. A slow Mautic made the page slow. When Mautic was down, each page waited for a timeout. Anyone could cause this by sending requests with invented Mautic cookies.

## Decision

**Rendering never calls Mautic.** It uses what is stored:

1. **An audience is stored:** use it. If it is out of date, use it anyway and refresh it in the background.
2. **Nothing is stored:** the answer is "unknown". The visitor sees the Default, and a job is set up to fetch the audience.

The job runs after the response has been sent, or on cron if `warm_on_terminate` is off. A site-wide limit caps how many new lookups start each minute, so invented cookies can't flood Mautic.

**A circuit breaker protects the jobs.** After a failure it stops them for a cooldown, then lets one job try. If that works, the others follow. Rendering doesn't go through the breaker, because rendering makes no calls.

**Bad input is stopped early.** The Mautic cookie must be a positive whole number. Unknown contacts and failures are remembered for a short time, so they aren't asked for again.

| Setting (`visitor_attributes_mautic.settings`) | Default |
| :--- | :--- |
| `circuit_breaker_threshold` | 1 failure |
| `circuit_breaker_cooldown` | 60 seconds |
| `negative_cache_ttl` | 60 seconds |
| `warm_on_terminate` | on |
| `warm_rate_limit` | 120 new lookups a minute |

### Alternatives considered

- **Asking during rendering, with a short timeout and a breaker.** The visitor would get the right variant on the first page, but each new visitor would still wait.
- **Asking from the browser.** This would show the Default first and then replace it, and would reveal the visitor's segments to scripts on the page.

## Consequences

- **The first page after a visitor becomes known to Mautic shows the Default.** The right variant normally shows from the next page. Write the Default so that it makes sense for everyone.
- **A visitor can see an out-of-date variant once** after their segment changes.
- **If Mautic is down, pages stay fast.** Visitors with a stored audience keep their variant for as long as it is stored.
- **Timeouts for the jobs** are set in the Advanced Mautic Integration module: 10 seconds in total and 3 to connect by default. Shorter values, such as 2 and 1, are better.

See [Visitor Attributes and Mautic](../site-building/visitor-attributes-and-mautic.md).
