---
title: Canvas Personalization & Sentence Builder
tags:
  - authoring
  - canvas_conditional_container
  - condition_analytics
---

# Canvas Personalization & Sentence Builder

`canvas_conditional_container` (CCC) lets editors and marketers personalize sections inside **Drupal Canvas** without leaving the visual editor or managing nested configuration forms.

## Condition Groups & Conditional Containers

Every personalized region uses two Canvas components:

1. **Condition Group (`condition_group.group`):** Holds priority-ordered variant slots (`variants`) and a mandatory **`Default`** fallback slot (`default`). Evaluation is **first-match-wins** from top to bottom.
2. **Conditional Container (`conditional_container.container`):** Wraps the personalized components inside its `content` slot and defines **Visibility rules** in the Canvas sidebar.

!!! tip "Always Populate the Default Slot"
    First-time visitors, visitors who decline consent, or sessions where an external connector (like Mautic) is in circuit-breaker fallback will see the **Default** slot. Never leave the `Default` slot empty unless the section should disappear completely when no rules match.

### Editorial Guardrails

CCC enforces pre-publish safety checks directly in the Canvas editor:

- **Missing or Disabled Contexts:** Referencing a missing or disabled Context blocks saving and publishing.
- **Unreachable Variant Graying:** Placing a ruleless ("Always visible") Conditional Container above lower variants grays out the shadowed variants in the Canvas preview and warns the editor.
- **Twig Debug Comments:** When Twig debugging is enabled, HTML comments explain why a variant rendered without leaking unchosen variant markup into anonymous server-rendered HTML.

## Two-Line Sentence Builder UI

Designed for narrow `320px`–`400px` Canvas sidebars, the Sentence Builder replaces multi-column rule tables with compact **two-line rule cards**:

- **Line 1:** Condition source / Context / visibility provider selector (e.g., Context, `ab_split_test`, `mautic_segment`, or `growthbook`), plus hover- and focus-revealed **Duplicate** and **Remove rule** actions.
- **Line 2:** Folded natural-language verb (`is` / `is not` or `is one of` / `is none of`) and value selector.
- **Shared `AND | OR` Connector Pills:** Sibling rules inside an indented group card share a single clickable `AND | OR` pill on the vertical connector rail, and sibling rule groups combine via top-level **All match (AND)** / **Any matches (OR)** toggles.
- **Live Plain-English Summary Header:** A dynamically generated summary sentence at the top of the rule panel (also used as the collapsed node label in the Canvas layer tree) lets editors verify variant priority order at a glance.
- **Lowercase Query-Parameter Normalization:** Values entered for query-parameter rules (`condition_query:*` / `request_param`) normalize to lowercase on entry and save to avoid silent case-sensitivity mismatches.

## Accessible Split-Operator Negation Pill & Runtime Badges

When negating a rule or inspecting portability in the sidebar:

- **Accessible Negation Pill:** Uses a vanilla-JS `Drupal.behaviors` handler (`once()`) with `role="group"` and `aria-pressed` toggle buttons (`is` vs. `is not` with a ban icon, muted red tint, and `forced-colors` dashed border), `aria-live="polite"` rule summaries, and synchronization to hidden `negate` form inputs.
- **Runtime Badges (`Edge-ready` vs. `Server-only`):** When `portable_conditions` is enabled, keyboard-focusable `Edge-ready` / `Server-only` badges indicate whether a rule can execute in Browser JS or Cloudflare Workers.
- **Cache & CDN Diagnostic Callouts:** The sidebar warns editors when placing `visitor_attributes` rules in site-wide templates (which disables Internal Page Cache across the site) or when targeting `utm_*` parameters that CDNs may strip before origin requests.

## A/B and A/B/n Custom Percentage Weights

When using `condition_analytics`'s `ab_split_test` visibility provider:

- Configure **custom percentage weights** (for example `80/20`, `70/20/10`, or weighted holdbacks) rather than being restricted to `50/50`.
- Configured weights feed directly into `condition_analytics` Sample Ratio Mismatch (SRM) expected ratios.
- Visitors are bucketed deterministically via the `ca_ab` cookie with zero PHP session creation.
