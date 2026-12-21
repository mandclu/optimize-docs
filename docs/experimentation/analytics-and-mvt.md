---
title: Condition Analytics & MVT
tags:
  - experimentation
  - condition_analytics
  - condition_analytics_mvt
---

# Condition Analytics & MVT

`condition_analytics` provides consent-gated, pre-aggregated exposure and conversion telemetry inside Drupal—avoiding `dblog` bloat and raw clickstream tables—paired with deterministic A/B/n split testing, governance guardrails, and optional full-factorial Multivariate Testing (`condition_analytics_mvt`).

## Pre-Aggregated Rollups & Conversion Attribution

- **Buffered Exposure Rollups:** `ExposureBufferSubscriber` captures Condition Group resolution events in memory and flushes a single batch on `KernelEvents::TERMINATE` to the `condition_analytics_exposure_rollup` queue. `ExposureRollupWorker` atomically upserts hourly and daily counters into `condition_analytics_exposure_summary`.
- **Conversion Attribution (`visitor_attributes_eca`):** Stamps seen Condition Group variants onto `webform_submission`, `commerce_order`, and `user` registration entities while incrementing `condition_analytics_conversion` and `condition_analytics_segment_attribution`.
- **Views + Charts 5.2+ Dashboards:** Ships three dashboards at `/admin/reports/condition-analytics` using open-source `charts_chartjs` or `charts_echarts`:
  1. **Overview Scorecard** (impressions, fallback rate, attributed conversions)
  2. **Container & Variant Leaderboard** (conversion rate, relative uplift, and plain-language badges: *Collecting data*, *Leader detected*, *Sample mismatch warning* via chi-square SRM detection)
  3. **Campaign & Segment Attribution View**
- **Paywall-Free Exports:** CSV and JSON exports at `/admin/reports/condition-analytics/export/csv` and `/export/json`.

## Lazy-Builder A/B/n Split Testing & Governance

- **`ab_split_test` Visibility Provider:** `AbExperiment` config entities support custom percentage weights (e.g., `80/20`, `70/20/10`) and deterministic `ca_ab` cookie persistence with zero PHP session creation.
- **Lazy-Builder Placeholdering:** Server-side experiment arms evaluate via `#lazy_builder` placeholders so Dynamic Page Cache caches the surrounding page cleanly.
- **Local Holdouts:** Configure `local_holdout_percent` (`0`–`50%`) and `holdout_variant_behavior` (`default_slot` or `control_arm`). Held-out visitors are tagged `is_holdout = 1` without suppressing unrelated Condition Groups on the same page.
- **Automated Guardrail Pauses (`GuardrailEvaluator`):** Evaluates configured thresholds (`max_fallback_rate_percent`, `min_sample_size`) during cron/queue runs. On breach, transitions the experiment to `paused_guardrail`, logs a PII-free row to `condition_analytics_guardrail_audit`, falls back to `Default`, and dispatches `GuardrailBreachedEvent`.
- **Winner Proposal Drafting (`WinnerProposalDrafter`):** Moves a winning variant into the primary/default slot of a Canvas `canvas_page` **auto-save draft** only—never publishing live autonomously.

## Optional Full-Factorial MVT (`condition_analytics_mvt`)

Full-factorial MVT is packaged separately from default A/B/n testing to keep everyday experimentation uncluttered and to enforce strict statistical power guardrails:

- **Authoring Model:** `MVT Container` (`mvt_container.container`, single `#lazy_builder` placeholder) → N `MVT Experiment`s (`mvt_experiment.experiment`) → weighted `MVT Variant`s (`mvt_variant.variant`), assigning a combined `arm_vector` via the `ca_mvt` cookie and logging to `condition_analytics_mvt_exposure`.
- **Pre-Flight Power Calculator:** Warns whenever estimated weekly conversions are `<= 50,000` (the `>50,000` weekly conversions / `>150,000` weekly visitors benchmark over 8–12 weeks), recommending sequential A/B testing instead.
- **Four-Gate Winner Readiness Checklist:**
  1. Bonferroni-adjusted statistical significance (`p < 0.05`)
  2. At least **2 full business cycles** completed
  3. Novelty-effect decay check (`<= 30%` lift decay Week 1 → Week 3)
  4. No segment reversals
