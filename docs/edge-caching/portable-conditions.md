---
title: Portable Conditions & Cloudflare Workers
tags:
  - edge-caching
  - portable_conditions
  - cloudflare
---

# Portable Conditions & Cloudflare Workers

`portable_conditions` compiles Drupal `Context` condition rules into versioned `JsonLogic` (`version: 1`) envelopes so identical personalization logic executes across **PHP**, **Browser JavaScript**, and **Cloudflare Workers** (`workerd`)—restoring full-page and CDN caching for anonymous personalized traffic.

## Compiled Rule Envelope (`version: 1`)

Every compiled rule envelope locks `version: 1`, `classification`, `required_facts`, and a `JsonLogic` `expression` built from CCC's binary-combinator AST (`and`, `or`, `!`):

```json
{
  "version": 1,
  "classification": "portable",
  "required_facts": ["device.type", "geo.country", "visitor.campaign"],
  "expression": {
    "and": [
      { "===": [{ "var": "geo.country" }, "US"] },
      { "===": [{ "var": "visitor.campaign" }, "spring_sale"] }
    ]
  }
}
```

### Partial Evaluation & Classification

During compilation, `portable_conditions` folds server-known conditions (routes, content types, user roles, languages) into constants and classifies each container:

| Classification | Meaning | Execution Plane |
| :--- | :--- | :--- |
| `portable` | All remaining conditions depend only on cataloged visitor/edge facts | `PHP`, `Browser JS`, or `Cloudflare Worker` |
| `server-only` | Relies on unportable server state or missing edge facts | `PHP` (origin) |
| `constant` | Folded to always `true` or always `false` | Eliminated at compile time |

### Missing Facts & Normalization Contract

Raw `JsonLogic` silently coerces missing values—for example evaluating `!(null in ["DE", "FR"])` as `true` and `null <= 100` as `true`. Every `portable_conditions` runtime wrapper enforces:

1. **Upfront `required_facts` Check:** If any key in `required_facts` is absent or `null`, the evaluator returns `"missing"` and falls back safely to server evaluation.
2. **Strict Equality (`===` / `!==`):** Eliminates PHP vs. JS `==` coercion divergence (e.g., `"" == 0`).
3. **Canonical Case & UTC Integers:** `geo.*` is uppercase (`"US"`), `visitor.*` / `device.*` / `request.query.*` are lowercase (`"mobile"`), and `time.*` facts use UTC Unix epoch integers (`time.timestamp`, `time.day_of_week`, `time.hour_utc`).

## Fact Catalog Summary (`FACT_CATALOG`)

| Fact Key | Type | Runtimes | Notes |
| :--- | :--- | :--- | :--- |
| `visitor.campaign`, `visitor.source`, `visitor.medium`, `visitor.landing_section` | `string` | `PHP`, `Browser JS`, `Worker` | Lowercase; unrecognized values collapse to `"other"`. |
| `visitor.is_returning`, `visitor.audience.<id>` | `boolean` | `PHP`, `Browser JS` (opt-in) | Consent-gated via Klaro; `visitor.audience.<id>` returns `missing` at edge unless synced. |
| `cookie.<name>` | `string` | `PHP`, `Browser JS`, `Worker` | `HttpOnly` cookies return `missing` in Browser JS. |
| `header.<name>` | `string` | `PHP`, `Worker` | Unavailable in Browser JS (`missing`). |
| `request.query.<param>`, `request.path` | `string` | `PHP`, `Browser JS`, `Worker` | Query keys/values lowercased; CDNs may strip `utm_*`. |
| `time.timestamp`, `time.day_of_week`, `time.hour_utc` | `integer` | `PHP`, `Browser JS`, `Worker` | UTC-only; use `Edge` or `Server` for strict promo cutoffs. |
| `geo.country`, `geo.region`, `geo.continent` | `string` | `PHP`, `Worker` | Uppercase ISO codes; unavailable in Browser JS (`missing`). |
| `device.type`, `device.os` | `string` | `PHP`, `Browser JS`, `Worker` | Lowercase enums (`"mobile"`, `"desktop"`, `"ios"`, etc.). |

## Evaluation Modes (`canvas_conditional_container`)

=== "Server Mode (Default)"
    Native Drupal evaluation on origin. Disables Internal Page Cache when visitor-varying attributes are present. Supports `portable_conditions.settings:shadow_compare` logging to compare PHP `JsonLogic` results against `Context`.

=== "Browser Mode"
    Renders all Condition Group variants hidden via CSS with `data-pc-rule` envelopes and evaluates allowlisted facts client-side (`portable_conditions/browser_runtime` via `json-logic-js`), restoring Drupal Internal Page Cache hits.

    - Requires opting in to `visitor_attributes.settings:readable_cookie.enabled` (default cookie name `visitor`, **off by default**), leaving `visitor_attributes`'s `HttpOnly` cookie untouched.
    - **Security caveat:** Browser-mode HTML includes all variant markup in page source; never use it for sensitive content.

=== "Edge Mode (Cloudflare Workers)"
    Deploy `edge/cloudflare/` (`wrangler.toml`) and publish rules via `/portable-conditions/rules.json` or `drush pc:publish`.

    - The Worker evaluates URL, `request.cf` geo, cookie, and device facts into compact **outcome cache keys**.
    - **Ingress Header Stripping:** The Worker strips any client-supplied `X-Optimize-Outcome` and `X-Optimize-Edge-Secret` headers on ingress; Drupal's `EdgeOutcomeResolver` validates the shared secret or trusted CIDRs.

## Related Decisions

- [ADR-002: JsonLogic (v1) Over CEL for Portable Conditions](../decisions/adr-002-jsonlogic-over-cel.md)
