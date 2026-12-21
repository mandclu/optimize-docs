---
title: Recipes & Installation
tags:
  - site-building
  - recipes
  - optimize_demo
---

# Recipes & Installation

Drupal Optimize ships as a base production recipe (`recipes/optimize`) paired with opt-in sub-recipes for edge caching, Mautic, AI/MCP tooling, and external experimentation/analytics adapters.

!!! warning "Do Not Ship `optimize_demo` to Production"
    `recipes/optimize_demo` and `web/modules/custom/optimize_demo` (`DemoSeeder`) are strictly for local QA and stakeholder demos. They are intentionally omitted from `recipes/optimize`.

## Base Production Recipe (`recipes/optimize`)

The base `recipes/optimize` recipe installs and wires the core open-source stack:

- `canvas_conditional_container`
- `context` (`^5.0.0-rc4`)
- `visitor_attributes` + `visitor_attributes_klaro` + `visitor_attributes_geoip` + `visitor_attributes_eca`
- `condition_analytics` (with `charts` 5.2+ and an open-source chart provider such as `charts_chartjs` or `charts_echarts`)
- `portable_conditions`

=== "DDEV (Local)"

    ```bash
    ddev drush recipe /var/www/html/recipes/optimize
    ddev drush cache:rebuild
    ```

=== "Composer / Drush (Production)"

    ```bash
    drush recipe recipes/optimize
    drush cache:rebuild
    ```

## Opt-In Sub-Recipes

Layer additional capabilities by applying only the sub-recipes your organization needs:

| Sub-Recipe | Purpose | Key Modules Enabled |
| :--- | :--- | :--- |
| `recipes/optimize_edge` | Edge publishing & hardened analytics beacon | `portable_conditions` edge config, `condition_analytics` beacon settings |
| `recipes/optimize_mautic` | Mautic behavioral audiences & split consent | `visitor_attributes_mautic` |
| `recipes/optimize_ai` | In-UI Canvas Page Agent & MCP Tool API plugins | `canvas_conditional_container_tools`, `visitor_attributes_tools`, `condition_analytics_tools` |
| `recipes/optimize_growthbook` | GrowthBook PHP SDK & REST lifecycle sync | `condition_analytics_growthbook` |
| `recipes/optimize_ga4` | GA4 Measurement Protocol & 72h session bridge | `condition_analytics_ga4` |
| `recipes/optimize_matomo` | Matomo Content Tracking & visit-scoped dimensions | `condition_analytics_matomo` |
| `recipes/optimize_umami` | Lightweight cookieless Umami event sink | `condition_analytics_umami` |
| `recipes/optimize_posthog` | PostHog feature-flag & event sink bridge | `condition_analytics_posthog` |

## Demo & QA Recipe (`recipes/optimize_demo`)

For repeatable demos and manual QA checkpoints without baking static timestamps into configuration, apply `recipes/optimize_demo` alongside `web/modules/custom/optimize_demo`:

```bash
ddev drush recipe /var/www/html/recipes/optimize_demo
ddev drush optimize-demo:seed --reset
```

`DemoSeeder` generates relative-date exposure summaries, conversion attribution rows, and sample MVT/GrowthBook/GA4 datasets so dashboards always render current 7-, 14-, and 30-day trends.
