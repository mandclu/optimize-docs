---
title: "ADR-004: Human-in-the-Loop Publishing & Zero Autonomous Promotion"
tags:
  - adr
  - ai-mcp
  - condition_analytics
  - governance
---

# ADR-004: Human-in-the-Loop Publishing & Zero Autonomous Winner Promotion

**Status:** Accepted

## Context

Drupal Optimize integrates AI assistants (`drupal_canvas_page_agent` and external MCP clients via `*_tools` submodules) and automated experimentation tools (`condition_analytics_tools`, `condition_analytics_mvt_tools`, `condition_analytics_growthbook`). Fully autonomous AI publishing or automated winner promotion could push broken rules, underpowered winners, or unreviewed content directly to live visitors.

## Decision

1. **Draft-Only Auto-Save Isolation:** All AI/MCP write tools (`ccc_set_container_rules`, `ca_scaffold_experiment`, `ca_propose_winner`, `mvt_scaffold_container`) write **strictly to Drupal Canvas's entity-keyed auto-save draft store** and never invoke `canvas_publish_auto_saves`. Live publication always requires an explicit human holding `publish auto-saves`.
2. **Zero Autonomous Winner Promotion:** Neither `ca_propose_winner` (`WinnerProposalDrafter`) nor `GrowthBookRestClient` promotes a winning variant to live traffic autonomously:
   - `ca_propose_winner` refuses to draft when SRM (`srm_detected`) or `paused_guardrail` breaches are active (unless explicitly overridden) and writes only a Canvas auto-save draft for one-click human approval.
   - GrowthBook `POST /v1/experiments` preserves `202 Accepted` confirmation URLs and `gates` blockers without bypassing GrowthBook approval workflows.
   - MVT winners require passing the **Four-Gate Winner Readiness Checklist** (Bonferroni `p < 0.05`, ≥ 2 full business cycles, ≤ 30% novelty decay Week 1 → Week 3, and no segment reversals).

## Consequences

- **Safe Guardrail Automation:** While winner promotion is never autonomous, **safety pauses** (`GuardrailEvaluator` → `paused_guardrail`, `GrowthBookFeatureToggler` → `POST /v2/features/{id}/toggle`) *do* execute automatically on guardrail breaches, falling back cleanly to the `Default` slot.
- **Editorial Accountability:** Non-UID-1 `checkAccess()` checks and Canvas auto-save review ensure human editors remain the final gatekeepers of live site changes.
