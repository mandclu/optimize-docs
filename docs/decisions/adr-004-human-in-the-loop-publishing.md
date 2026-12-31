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

1. **Page changes are drafts.** AI and MCP tools that change a page (such as `ccc_set_container_rules`, `ccc_personalize_component`, `ca_scaffold_experiment`, `ca_propose_winner` and `mvt_scaffold_container`) write only to Drupal Canvas's auto-save drafts. None of them publishes. Publishing takes a person with the permission `publish auto-saves`.
2. **No winner is promoted to live traffic automatically.**
    - `ca_propose_winner`, and the scheduled end of an experiment, write a Canvas draft, and only when the experiment passes the eligibility checks.
    - Some checks can never be overridden: a guardrail pause, a sample ratio mismatch, missing data or a missing baseline, no leader after correction for multiple comparisons, and a leader with an error rate over the limit.
    - Three can be, by someone with `administer condition analytics` who gives a reason. The override is logged. They are the minimum duration, the planned sample size, and exposures or conversions that Drupal hasn't verified.
    - Creating a GrowthBook experiment returns GrowthBook's own confirmation link and approval gates. Drupal doesn't bypass them.
    - A multivariate winner must pass a readiness checklist: a corrected p-value of 0.05 or less at the planned sample size and duration, two full business cycles, and at most 30% novelty decay. Reversals within segments can't be computed from the data, so the checklist reports them as not available.

## Consequences

- **Safety pauses are automatic.** When an experiment crosses a guardrail, `GuardrailEvaluator` pauses it and visitors see the Default. With the GrowthBook module, the linked feature can be switched off too. Stopping harm quickly matters more than review.
- **Not everything is a page draft.** Contexts, experiments, allowed campaign values and GrowthBook features have no draft state. Tools that change them take effect at once, so they depend on the user's permissions. `growthbook_toggle_feature` changes a live feature.
- **People stay accountable.** Every tool checks the current user's permissions when it runs, and an editor reviews each draft in Canvas before it goes live.
