---
title: Architecture & Privacy Invariants
tags:
  - overview
  - canvas_conditional_container
  - visitor_attributes
  - portable_conditions
  - condition_analytics
---

# Architecture & Privacy Invariants

Drupal Optimize establishes a **consent-first, cache-safe, zero-warehouse personalization and experimentation layer** directly inside Drupal. Teams can start with zero-dependency server-side personalization and native Views/Charts reporting on day one, then layer in Mautic behavioral segments, Cloudflare Workers edge caching, GrowthBook statistical acceleration, or Google Analytics 4 (GA4) reporting as traffic and maturity grow.

![Drupal Optimize Architecture Diagram](../assets/images/drupal_optimize_architecture_diagram.png)

## Layered Separation of Concerns

Each module in the ecosystem owns a single responsibility and communicates through standard Drupal interfaces:

| Architectural Layer | Canonical Module(s) | Core Responsibility and Guardrails |
| :--- | :--- | :--- |
| **Visual Variant Authoring** | `canvas_conditional_container` | Renders priority-ordered **Condition Groups** containing **Conditional Container** variants (first match wins) and a mandatory **Default** fallback slot inside Drupal Canvas. |
| **Rule Composition** | `context` (primary), `eca` (planned `portable_conditions` Phase 8) | Evaluates reusable Drupal Context entities (`require_all` = `AND`, `require_any` = `OR`, plus per-condition `negate`). See [ADR-001](../decisions/adr-001-boolean-eca-models.md) for why boolean-returning ECA models are non-priority. |
| **Privacy-First Visitor Traits** | `visitor_attributes`, `visitor_attributes_klaro`, `visitor_attributes_geoip`, `visitor_attributes_eca` | Captures first-party traits (UTM campaign, landing section, GeoIP, device, and vendor-neutral yes/no audiences) only after Klaro consent, collapsing unrecognized parameters to `"other"` and never storing IPs or `User-Agent` strings. |
| **Behavioral Audiences** | `visitor_attributes_mautic` | Translates Mautic segments and tags into vendor-neutral `visitor_attributes` yes/no audiences behind a strict timeout and circuit breaker. |
| **Telemetry & Experimentation** | `condition_analytics`, `condition_analytics_mvt`, `condition_analytics_*` | Records consent-gated, pre-aggregated variant exposures, links conversions via `visitor_attributes_eca`, runs cookie-persisted A/B/n split tests, and dispatches to GrowthBook, GA4, Matomo, Umami, or PostHog. |
| **Portable & Edge Execution** | `portable_conditions` | Compiles Context rules into versioned `JsonLogic` (`version: 1`) expressions with partial evaluation so identical rules execute across PHP, Browser JS, and Cloudflare Workers. |
| **Governed AI & MCP** | `canvas_conditional_container_tools`, `visitor_attributes_tools`, `visitor_attributes_mautic_tools`, `condition_analytics_tools`, `condition_analytics_mvt_tools` | Exposes progressive-discovery `drupal/tool` plugins to Claude Desktop (MCP) and Canvas's in-UI `drupal_canvas_page_agent`, writing strictly to Canvas's auto-save draft store. |

## End-to-End Request Lifecycle

1. **Consent & Trait Resolution:** When a visitor arrives on a personalized Canvas page, `visitor_attributes` checks `ConsentGate` (via `visitor_attributes_klaro`). If consent is granted—or if `unconsented_policy` permits `'cookieless'` aggregate counting—`visitor_attributes` resolves allowlisted traits using Dynamic Page Cache varied by compact allowlisted cache contexts rather than per-visitor PHP sessions.
2. **Variant Selection & Fallback:** During page assembly (or in Browser/Edge mode via `portable_conditions`), `canvas_conditional_container` evaluates each Condition Group top-to-bottom. The first Conditional Container whose Context or visibility provider passes renders; if none match—or if an external connector's circuit breaker is open—the Condition Group renders its **Default** slot cleanly.
3. **Buffered Exposure & Conversion Attribution:** As each Condition Group resolves, `condition_analytics` buffers an in-memory exposure event (`container_id`, `variant_id`, `is_fallback`, `matched_provider_rule`). On `KernelEvents::TERMINATE`, a single batch flushes to the `condition_analytics_exposure_rollup` queue, which atomically upserts hourly and daily counters into `condition_analytics_exposure_summary`. When the visitor submits a Webform, completes a Commerce order, or registers an account, `visitor_attributes_eca` stamps the conversion entity with first-touch traits and seen variants while incrementing `condition_analytics_conversion`.
4. **Reporting & Human-Reviewed Iteration:** Site builders review the **Overview Scorecard**, **Container & Variant Leaderboard**, and **Campaign & Segment Attribution View**. Editors or AI assistants can draft new Condition Group variants or "promote winner" updates in Canvas's auto-save draft store for explicit human review and publication.

## Privacy-by-Design Invariants

!!! danger "Non-Negotiable Invariants"
    1. **Never for Access Control:** Visitor attributes, query parameters, cookies, Mautic segments, and portable rules can all be inspected or spoofed by visitors. Never use them to gate sensitive content, grant roles, or enforce security boundaries.
    2. **Consent Before Capture:** `visitor_attributes` blocks all trait capture, GeoIP lookups, and audience resolution until a consent mode (such as `visitor_attributes_klaro` with `cookie` storage) is configured and evaluated. If `consent.mode` is `not_configured`, `condition_analytics` fails closed and suppresses all telemetry.
    3. **Zero Raw PII Persistence:** `condition_analytics` summary tables, queues, and Redis rate-limiters never persist visitor IP addresses, `User-Agent` strings, or personal identifiers. Drupal's core `flood` service is intentionally avoided because it logs client IPs.

## Related Decisions

- [ADR-001: Why Boolean-Returning ECA Models Are Non-Priority](../decisions/adr-001-boolean-eca-models.md)
- [ADR-002: JsonLogic (v1) Over CEL for Portable Conditions](../decisions/adr-002-jsonlogic-over-cel.md)
- [ADR-003: Deferring the Hardened Beacon Micro-Endpoint](../decisions/adr-003-hardened-beacon-deferral.md)
- [ADR-004: Human-in-the-Loop Publishing & Zero Autonomous Promotion](../decisions/adr-004-human-in-the-loop-publishing.md)
