---
title: External Adapters (GrowthBook, GA4, Matomo, Umami, PostHog)
tags:
  - experimentation
  - growthbook
  - ga4
  - matomo
  - umami
  - posthog
---

# External Adapters

`condition_analytics` delegates advanced statistical math, enterprise reporting, and qualitative UX diagnostics (heatmaps, funnels, session replays) to external platforms through consent-gated `#[AnalyticsSink]` dispatchers and visibility providers.

## Adapter Comparison Matrix

| Adapter Module | Recipe | Primary Capabilities | Key Constraints & Guardrails |
| :--- | :--- | :--- | :--- |
| `condition_analytics_growthbook` | `recipes/optimize_growthbook` | GrowthBook PHP SDK `v3+`, PSR-16 feature caching, Bayesian stats, CUPED, sequential testing, Multi-Armed Bandits, warehouse SQL, Wave 7 REST lifecycle sync | `ca_gb_id` `HttpOnly` cookie only after `ConsentGate`; `2s` timeout fallback; never commit `rest_api_key` to exported config; `202 Accepted` approval gates preserved. |
| `condition_analytics_ga4` | `recipes/optimize_ga4` | GA4 Measurement Protocol (`Ga4EventSink`), 25-event batching, DebugView (`/debug/mp/collect`) | Requires `js/ga4-session-bridge.js` (`ca_ga4_bridge` cookie, 72-hour max TTL) to pass `client_id` / `session_id`; respects 50/25/10 dimension caps and omits `matched_provider_rule`; zero traffic when consent denied. |
| `condition_analytics_matomo` | `recipes/optimize_matomo` | Matomo Content Tracking (`Action::TYPE_CONTENT_NAME`) & visit-scoped custom dimensions | Pairs with Drupal `matomo` module; supports cookieless `config_id` mode and deep links to Matomo reports. |
| `condition_analytics_umami` | `recipes/optimize_umami` | Lightweight cookieless event sink for funnels, journeys, heatmaps, session replays | Configurable tracker script & collect endpoint paths to resist ad-blocker stripping. |
| `condition_analytics_posthog` | `recipes/optimize_posthog` | PostHog feature-flag & event sink bridge | Consent-gated dispatch via `ConsentGate`. |

## GrowthBook Setup Highlights

- **Local DDEV:** Use the `mandclu/ddev-growthbook` DDEV add-on (`ddev add-on get mandclu/ddev-growthbook && ddev restart && ddev growthbook`), which provisions GrowthBook, MongoDB, and a PostgreSQL warehouse (`http://growthbook:3100` for PHP SDK, `https://<project>.ddev.site:3000` for UI).
- **Wave 7 REST API Lifecycle Sync:** `GrowthBookRestClient` wraps `GET /v1/experiments`, `GET /v2/features/{id}`, `POST /v1/experiments`, and `GET /v1/experiments/{id}/results` with `X-GrowthBook-Requested-By` audit headers. `GrowthBookFeatureToggler` listens for `GuardrailBreachedEvent` and invokes `POST /v2/features/{id}/toggle` to pause degraded features automatically.

## GA4 Setup Highlights

- **72-Hour Session Bridge:** Server-sent Measurement Protocol hits appear as `(not set)` unless paired with an active browser session within 72 hours. `js/ga4-session-bridge.js` attaches **only** when `ConsentGate` resolves `STATE_GRANTED`, reading `client_id` and `session_id` via `gtag('get', ...)` or GTM `dataLayer` into `ca_ga4_bridge`.
- **Cardinality & EEA Consent Mode v2:** Keep custom dimensions within GA4's 50 event / 25 user / 10 item caps and below the 500-value high-cardinality threshold.
