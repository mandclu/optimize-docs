---
title: "ADR-009: Depending on Mautic Audiences"
tags:
  - adr
  - visitor_attributes_mautic
---

# ADR-009: Depending on Mautic Audiences

**Status:** Accepted

## Context

`visitor_attributes_mautic` needs to know which Mautic segments and tags a visitor has. Two contributed modules already do much of this:

- [Advanced Mautic Integration](https://www.drupal.org/project/advanced_mautic_integration) connects Drupal to Mautic's API and adds the tracking script.
- [Mautic Audiences](https://www.drupal.org/project/mautic_audiences) looks up and stores segments and tags, receives Mautic's webhooks, connects a visitor to an account at login, and checks consent through Klaro.

A review of the releases available then found good foundations: signed webhooks, a local store, consent that fails closed, and broad tests. It also found gaps that mattered here:

- A failed lookup looked the same as "no segments", so a circuit breaker couldn't count failures.
- With nothing stored, the lookup ran while the page rendered.
- Mautic's cookie value wasn't checked before a lookup, and failures weren't remembered.
- There was no public way to erase a visitor's stored data.
- There was no way to set a timeout for connecting.

### Options

- **A:** Depend on both modules, propose the fixes there, and work around the gaps until they are released.
- **B:** Write a small Mautic client instead.
- **C:** Depend on them, but read their storage directly.

## Decision

**A.** Keep both dependencies, and fix the gaps where they are.

Option B would mean owning webhooks, login handling, consent and an API client. Option C relies on storage details that can change without notice.

## Where it ended up

The gaps were closed in the modules themselves, and the workarounds here are gone. `visitor_attributes_mautic` now requires Advanced Mautic Integration 1.7 and Mautic Audiences 1.4 or later, and uses their public services:

| Gap | Now |
| :--- | :--- |
| Hidden failures | Mautic Audiences sends an `AudienceLookupFailedEvent`, which the circuit breaker counts |
| Lookup while rendering | This module reads the store and never asks while rendering. Mautic Audiences has a similar setting of its own, `request_path_mode: cache_only` |
| Repeated failures | Remembered for `failure_ttl` seconds |
| Erasing data | A public method removes a visitor's stored audience |
| Timeouts | Settings for the total time and for connecting |

## Consequences

- **Less code to own.** Webhooks, storage, login handling and the Klaro check are maintained in one place, for every site that uses Mautic with Drupal.
- **Security coverage.** Both modules are covered by Drupal's security advisory policy in the versions named above.
- **A dependency on others' schedules.** A new major version of Drupal can be supported only when both modules support it. Both have few maintainers. If either stops being maintained, option B is the fallback.
- **The dependency stays in one module.** Containers, Contexts and tokens see only a yes or no audience, so another source could replace Mautic without changing a page.

See [ADR-008](adr-008-mautic-async-lookup.md) for why rendering never waits, and [Compatibility](../overview/compatibility.md) for versions.
