---
title: "ADR-003: Deferring the Hardened Beacon Micro-Endpoint"
tags:
  - adr
  - condition_analytics
  - portable_conditions
  - security
---

# ADR-003: Deferring the Hardened Beacon Micro-Endpoint Until `portable_conditions`

**Status:** Accepted (`BEACON_SPIKE.md` Option C)

## Context

Pure server-side exposure hooks (`ExposureBufferSubscriber`) do not fire when Internal Page Cache, Varnish, or a CDN serves a cached response. Wave 1 evaluated three options for `navigator.sendBeacon` telemetry:

- **Option A:** Standard Drupal controller (`beacon_enabled`).
- **Option B:** Stripped-down PHP + Redis micro-endpoint outside `index.php`.
- **Option C:** Defer the micro-endpoint to Wave 5 (`portable_conditions`), keeping `beacon_enabled: false` by default in Wave 1.

## Decision

Adopt **Option C**: defer the stripped-down PHP + Redis micro-endpoint (`beacon/beacon.php`) until Wave 5 (`portable_conditions`), when Browser and Cloudflare Worker runtimes re-enable full-page and CDN caching for anonymous personalized traffic.

## Consequences

- **Wave 1 Safety & Simplicity:** Prior to Wave 5, pages using `visitor_attributes` already bypass Internal Page Cache and rely on Dynamic Page Cache varied by compact contexts, so server-side hooks capture uncached hits and DPC misses without exposing an unauthenticated endpoint.
- **Wave 5 Security Blueprint:** When enabled in Wave 5, `beacon/beacon.php` enforces:
  1. Render-time deterministic **22-character HMAC-SHA256** (`data-ca-sig`) over `(container_id, variant_id, is_fallback, matched_rule_hash)`—cache-safe with no per-visitor nonce or short timestamp.
  2. **Cached config allowlist** (`beacon_config.json`) + strict schema bounds (`[a-zA-Z0-9_.-]{1,64}`, `is_fallback` in `{0, 1}`, `matched_provider_rule` ≤ 255 chars) to prevent primary-key cardinality flooding.
  3. **PII-free Redis fixed-window rate limits** (`ca:rl:global:<min>`, `ca:rl:c:<container_id>:<min>`) and bounded queue depth—explicitly avoiding Drupal's core `flood` table because it logs client IPs.
  4. **Authoritative server-side `ConsentGate` enforcement** (never trusting client-supplied `consent_state`).
