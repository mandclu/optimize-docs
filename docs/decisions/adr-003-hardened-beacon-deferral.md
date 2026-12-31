---
title: "ADR-003: The Hardened Beacon"
tags:
  - adr
  - condition_analytics
  - portable_conditions
  - security
---

# ADR-003: The Hardened Beacon

**Status:** Accepted. The beacon was deferred at first. It has since shipped, off by default.

## Context

Drupal counts an exposure when it renders a Condition Group. When Internal Page Cache, Varnish or a CDN serves the page, Drupal doesn't run, and the exposure isn't counted. The browser can report it with `navigator.sendBeacon`, but that needs an endpoint that anyone can call without logging in.

### Threat model

| Threat | What could happen |
| :--- | :--- |
| **Made-up names** | Random container or variant IDs each create a row, until the table is too large to use |
| **Inflated counts** | A script sends the same exposure many times, and changes the result of an experiment |
| **Exhausted PHP workers** | Each beacon starts Drupal, so a flood takes the site down |
| **Bypassed consent** | The browser claims consent the visitor didn't give, or the endpoint records personal data |
| **Malformed input** | Large bodies or wrong types cause errors or bad data |

### Options

- **A:** a normal Drupal route.
- **B:** a small PHP script with Redis that doesn't start Drupal.
- **C:** wait.

## Decision

**First, C.** At that time, a page that used visitor attributes was never cached for everyone, so Drupal counted almost all exposures. A public endpoint would have added risk for little gain. The endpoint had to meet these acceptance criteria before it could ship:

1. It does nothing unless a setting turns it on.
2. It refuses a beacon with a missing or wrong signature, or an unknown container or variant.
3. It refuses a variant that has been removed from the site.
4. It checks the size and type of every field, and answers 400 to a malformed body.
5. It decides consent on the server. What the browser says about consent is ignored.
6. Its queue has a maximum length.
7. No IP address, user agent or visitor ID reaches the tables, the queue, the flood table or the log.

**Then, A and B.** Evaluation in the browser made it possible to cache a personalized page for everyone, so the beacon was built. Both endpoints exist, and a site chooses one:

| | Drupal route | Redis script |
| :--- | :--- | :--- |
| Where | `/condition-analytics/beacon` | [`beacon/beacon.php`](https://git.drupalcode.org/project/condition_analytics/-/blob/1.0.x/beacon/beacon.php), at an address you choose |
| Starts Drupal | Yes | No |
| Needs | Nothing more | Redis, the `phpredis` extension and a configuration file outside the web root |
| Limits | Queue length | Queue length, and requests per minute in total and per container |

`beacon_enabled` is `false` by default. The `optimize_edge` recipe turns it on.

## Consequences

- **The signature is made when the page is rendered.** It covers the container, the variant, whether it is the Default, whether the visitor is held out, and a hash of the matching rule. It is a 22-character HMAC-SHA256. Each kind of message has its own key, derived from the site's beacon key, and a previous key can stay valid while you change keys.
- **A beacon can be replayed.** The page is cached, so the signature is the same for everyone and can't expire soon. A limit per visitor would need an IP address, which this module doesn't store. Two things follow:
    - Limiting requests per IP address at the CDN or firewall is **required** when the beacon is on.
    - Beacon counts are marked unverified. They never promote a winner without an administrator's confirmation.
- **Drupal's flood service isn't used,** because it stores IP addresses.
- **Without Redis, the script accepts and drops beacons.** It answers 202 when the extension is missing or Redis can't be reached, so check that counts arrive after you set it up.
- **It covers only what the browser chose.** A page from a CDN or the Cloudflare Worker, with a variant that was chosen before the page was stored, sends no beacon, and that view isn't counted.
- **Tokens for each request,** made at the edge, or a challenge such as Turnstile are planned.

See [Analytics beacon](../edge-caching/beacon-architecture.md) to set it up. [`BeaconEndpointSecurityTest`](https://git.drupalcode.org/project/condition_analytics/-/blob/1.0.x/tests/src/Functional/BeaconEndpointSecurityTest.php) covers the criteria above.
