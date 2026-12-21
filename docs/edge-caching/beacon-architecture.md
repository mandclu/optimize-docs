---
title: Hardened Analytics Beacon
tags:
  - edge-caching
  - condition_analytics
  - security
---

# Hardened Analytics Beacon

When `portable_conditions` enables Browser or Edge mode, Drupal's Internal Page Cache and CDN caches serve anonymous hits without invoking PHP render hooks. `condition_analytics` pairs with those cached responses using a stripped-down **PHP + Redis beacon micro-endpoint** (`beacon/beacon.php`).

## Threat Model & Defenses (`BEACON_SPIKE`)

An unauthenticated `navigator.sendBeacon` endpoint must resist primary-key cardinality flooding, counter poisoning, PHP-FPM exhaustion, and privacy leakage:

1. **Deterministic Render-Time HMAC-SHA256 (22 Characters):**
   - At render time, `condition_analytics` signs `(container_id, variant_id, is_fallback, matched_rule_hash)` with a domain-separated key derived from Drupal's hash salt (`condition_analytics_beacon_v1`), truncated to 128 bits and base64url-encoded into a 22-character `data-ca-sig` attribute.
   - Because there is **no per-visitor nonce** and **no short-lived timestamp**, the signature is 100% cache-safe across Dynamic Page Cache, Varnish, and CDNs.
2. **Cached Config Allowlist & Schema Bounds:**
   - The micro-endpoint validates `(container_id, variant_id)` against an exported `beacon_config.json` allowlist so deleted or unpublished containers are rejected (`403`) even if stale cached HTML retains a valid HMAC.
   - Strict bounds: `[a-zA-Z0-9_.-]{1,64}` for IDs, `is_fallback` in `{0, 1}`, `matched_provider_rule` ≤ 255 chars.
3. **PII-Free Redis Rate Limiting:**
   - Drupal's core `flood` service logs client IP addresses and is **disqualified**.
   - Instead, `beacon/beacon.php` uses Redis `INCR` + `EXPIRE` fixed-window counters keyed strictly by `ca:rl:global:<min>` and `ca:rl:c:<container_id>:<min>`, plus bounded Redis list depth (`LLEN`), with zero IP, `User-Agent`, or session ID persistence.
4. **Authoritative Server-Side Consent Enforcement:**
   - Cached HTML never embeds per-visitor consent state—only public variant metadata and site-wide policy flags (`consentMode`, `unconsentedPolicy`).
   - Client-side JS checks `window.klaro?.getManager?.()?.getConsent('visitor_attributes')` before sending.
   - Server-side, the beacon never trusts a client-supplied `consent_state` field; it re-evaluates `ConsentGate` / Klaro cookies directly, suppressing writes under `'skip'` and forcing `'cookieless'` under `'cookieless'`.

!!! tip "FastCGI Routing Outside `index.php`"
    In production (and local DDEV via `ddev-redis`), route `/condition-analytics/beacon` directly to `beacon/beacon.php` in Nginx/FastCGI so hot-path hits bypass Drupal's full kernel bootstrap (`<2 ms` response). See `web/modules/custom/condition_analytics/docs/beacon-redis-setup.md` for local DDEV configuration.

## Related Decisions

- [ADR-003: Deferring the Hardened Beacon Micro-Endpoint](../decisions/adr-003-hardened-beacon-deferral.md)
