---
title: "ADR-007: Where Seen Variants Are Stored"
tags:
  - adr
  - visitor_attributes
  - condition_analytics
  - privacy
---

# ADR-007: Where Seen Variants Are Stored

**Status:** Accepted. Extended later with four ways to record variants.

## Context

To credit a conversion to a variant, the site must know which variants the visitor saw before it. The first version kept the list in the PHP session. An anonymous visitor with a session never gets a cached page, so counting conversions slowed the site down.

The list also has to be trustworthy. If a visitor can edit it, they can change the result of an experiment.

## Decision

**Keep the list in the signed `visitor_attributes` cookie,** and never in a PHP session.

- The cookie is already signed, limited in size and written only with consent.
- It holds the latest **10** Condition Groups. When it is full, the oldest entry goes first, but those of running experiments go last.
- Withdrawing consent removes it with the rest.

### Alternatives considered

- **A separate signed cookie.** A second copy of the signing, consent and removal code.
- **Storage on the server, under a random visitor ID.** No size limit, but it would create the visitor profile that Optimize avoids.

## Extended: four ways to record

Only Drupal can write that cookie, and only before the response headers are sent. Variants chosen in the browser, streamed late or served from a cache were never recorded, and their conversions weren't credited.

Recording them has a price: extra requests to Drupal, or less trust. The right choice differs between sites, so it became a setting, `seen_variant_mode`:

| Setting | How it is recorded | Extra requests to Drupal | Verified |
| :--- | :--- | :--- | :--- |
| `drupal` | The page carries a signed marker for each variant. The browser posts it to Drupal, which updates the cookie. | One for each new variant | Yes |
| `edge` | The Cloudflare Worker signs a cookie of its own. | None | Yes |
| `browser_cookie` | A script writes an unsigned cookie. At conversion, Drupal works out each experiment arm again and ignores a false claim. | None | No |
| `server` | Only what Drupal renders before the headers. | None | Yes, with gaps |

The module's default is `server`. The `optimize` recipe suggests `drupal`.

A related problem was the experiment cookie: streamed content came too late to set it, so a visitor could get a new arm on every page. The visitor's random ID is now created before the headers, and each arm is worked out from it.

## Consequences

- **Conversion tracking no longer stops pages from being cached.**
- **A visitor who sees more than 10 groups** can lose the oldest before converting. Running experiments are protected.
- **Unverified conversions count in reports, but never promote a winner alone.** An administrator has to confirm.
- **Conversions without a browser aren't credited,** such as an order placed by a payment provider's notification. There is no cookie on that request.

See [Choosing how conversions are attributed](../experimentation/choosing-attribution.md).
