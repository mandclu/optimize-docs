---
title: Visitor Attributes & Mautic
tags:
  - site-building
  - visitor_attributes
  - mautic
---

# Visitor Attributes & Mautic

`visitor_attributes` captures privacy-first, first-party traits (first-touch and latest-touch UTM parameters, landing section, referrer category, returning-visitor state, GeoIP country, and vendor-neutral yes/no audiences) without storing IPs or `User-Agent` strings.

## Consent Parity & Allowlists (`visitor_attributes`)

After installing `visitor_attributes`, **nothing runs until a consent mode is chosen** at **Configuration → System → Visitor attributes** (`/admin/config/system/visitor-attributes`):

- **Not configured (default):** Captures and stores nothing; all attributes evaluate to `unknown`, and Drupal's status report displays an error.
- **Ask a consent manager (`visitor_attributes_klaro`):** Delegates storage permission to Klaro's `visitor_attributes` service. Requires Klaro `cookie` storage (`storage_method === 'cookie'`) so the server can verify consent on every request.
- **No consent required:** Explicit site-builder declaration for jurisdictions that do not require opt-in consent.

### Parameter Allowlists & Cache Contexts

- Unrecognized UTM values collapse to `"other"` via configured allowlists to prevent cache-key explosion and primary-key cardinality bloat.
- Pages vary by compact `visitor_attribute:<id>` cache contexts rather than per-visitor PHP sessions.
- **Browser Mode Readable Cookie (Opt-In):** When using `portable_conditions` Browser mode, an optional second readable cookie (configurable name, defaulting to `visitor`, **off by default**) mirrors only explicitly allowlisted non-sensitive traits while leaving `visitor_attributes`'s `HttpOnly` cookie untouched.

## Mautic Behavioral Audiences (`visitor_attributes_mautic`)

`visitor_attributes_mautic` bridges Mautic 7.2+ segments and tags into `visitor_attributes`'s vendor-neutral yes/no audience layer (`/admin/config/system/visitor-attributes/audiences`) and exposes `MauticSegmentProvider` (`mautic_segment`) to Canvas Conditional Container.

### Circuit Breaker & Timeout Resilience

Because Mautic recalculates dynamic segments via cron (`mautic:segments:update`, with `campaign_contact_count_cache_ttl` defaulting to 12 hours), Drupal **never** blocks page rendering on slow Mautic API calls:

| Guardrail | Default | Behavior |
| :--- | :--- | :--- |
| `TimeoutMauticApiWrapper` (`http_timeout_seconds`) | `2` s | Caps Mautic API cURL requests (`CURLOPT_TIMEOUT`). |
| `MauticLookupGuard` (`lookup_timeout_ms`) | `200` ms | Enforces lookup budget and tracks consecutive failures. |
| Circuit Breaker (`circuit_breaker_threshold` / `cooldown`) | `1` failure / `60` s | Opens circuit on failure/timeout, returning `''` (falling back to the Condition Group's `Default` slot) with zero PII logged. |

### Mautic 7.2 Split Consent Scripts & Content Affinity

- **Pre-consent:** `visitor-attributes-mautic.js` loads `/mautic-essential.js` with `MauticConsent.runtimeReady = true` and `trackingEnabled = false`.
- **Post-consent:** Loads `/mtc.js` and forwards strictly allowlisted `content_affinity` metadata (`node_type`, `taxonomy_term`, `landing_section`, and `allowed_attributes` from `visitor_attributes_mautic.settings`).
- **Privacy Erasure:** When `visitor_attributes_eca` is enabled, user logout and the `Visitor: clear attributes` ECA action dispatch `visitor_attributes_eca.erasure`, expiring `mtc_id`, `mtc_sid`, and `mautic_session_id` cookies and clearing local `user.data` and `mautic_audiences_anonymous` cache entries.

!!! warning "Status Report Consent Parity & Drupal 12 Note"
    If `visitor_attributes_klaro` and `mautic_audiences_klaro` disagree on consent state, Drupal's status report warns that audiences may read as `unknown`. Additionally, `visitor_attributes_mautic` declares `^11.3 || ^12`, but upstream `mautic_audiences` and `advanced_mautic_integration` currently declare `^10.3 || ^11`.
