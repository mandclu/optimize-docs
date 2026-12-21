---
title: Consolidated Checkpoints 1–3
tags:
  - qa
  - checkpoints
---

# Manual QA & Checkpoints

Manual QA across Waves 1–7 is organized into three milestone checkpoints. Detailed step-by-step test matrices live in `web/modules/contrib/visitor_attributes/docs/plans/`.

## Checkpoint 1: Demo Recipe & MCP (Waves 1–2)

- **Scope:** `recipes/optimize_demo`, `optimize_demo` (`DemoSeeder` / `drush optimize-demo:seed --reset`), `canvas_conditional_container` two-line Sentence Builder UI, `condition_analytics` Views + Charts 5.2+ dashboards, and Claude Desktop MCP (`canvas_conditional_container_tools`, `visitor_attributes_tools`).
- **Key Assertions:**
  - `drush optimize-demo:seed --reset` populates relative-date exposures and conversions without errors.
  - Sentence Builder renders two-line cards, `AND | OR` pills, live summary headers, and lowercase query normalization.
  - Non-UID-1 MCP client executes the 8-step wrapping workflow into Canvas's auto-save draft store without auto-publishing.

## Checkpoint 2: Behavioral Audiences, Mautic, Analytics & In-UI AI (Waves 3–4)

- **Scope:** `visitor_attributes` audience layer, `visitor_attributes_mautic` dual-DDEV integration + circuit breaker, `condition_analytics` `ab_split_test` provider + SRM/uplift badges + CSV/JSON exports, and in-UI `drupal_canvas_page_agent` + `personalize-canvas-page` `SKILL.md`.
- **Key Assertions:**
  - Mautic segment updates sync via webhook/cron; status report flags consent divergence if `visitor_attributes_klaro` and `mautic_audiences_klaro` disagree.
  - Stopping Mautic triggers the `MauticLookupGuard` circuit breaker and falls back cleanly to the Condition Group's `Default` slot with zero PII logged.
  - `drupal_canvas_page_agent` wraps a component via `canvas_tools` + `canvas_conditional_container_tools` without misrouting to `canvas_component_agent`.

## Checkpoint 3: Edge Caching, Beacon Micro-Endpoint & `1.0` Release Gate (Waves 5–7)

- **Scope:** `portable_conditions` (`JsonLogic` `version: 1`, Browser mode `visitor` cookie, Cloudflare Workers `wrangler` / `workerd`), `condition_analytics` PHP/Redis `beacon/beacon.php` micro-endpoint, `recipes/optimize` packaging (excluding `optimize_demo`), Wave 6–7 adapters/governance, and Visitor Attributes Legal Review (`LEGAL_REVIEW_SIGNOFF.md`).
- **Key Assertions:**
  - Browser mode restores Internal Page Cache hits; Edge mode strips spoofed `X-Optimize-Outcome` / `X-Optimize-Edge-Secret` headers on ingress.
  - `BeaconEndpointSecurityTest` passes all 6 security assertions (feature gate, 22-char HMAC + allowlist rejection of cardinality floods, schema bounds, authoritative `ConsentGate`, bounded Redis/queue rate limits, zero PII in SQL/Redis/`dblog`).
  - `LEGAL_REVIEW_SIGNOFF.md` is signed off prior to tagging `1.0` releases.
