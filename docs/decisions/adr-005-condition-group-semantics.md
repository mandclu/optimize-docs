---
title: "ADR-005: Condition Group Semantics"
tags:
  - adr
  - canvas_conditional_container
  - context
---

# ADR-005: Condition Group Semantics

**Status:** Accepted

## Context

A Conditional Container shows or hides one piece of content. Personalizing a banner needs more: exactly one of several versions, and something for visitors who match none. With separate containers, an editor has to write rules that exclude each other. One mistake shows two banners, or none.

Several behaviors had to be settled, because they affect every page and every report:

- What happens when two variants match?
- Must there be a Default?
- What happens when a rule can't be evaluated?

## Decision

1. **The first match wins.** A Condition Group reads its variants from top to bottom and shows the first that matches. Order is priority, and editors change it by dragging.
2. **The Default is recommended, not required.** It shows when nothing matches. With none, the group shows nothing.
3. **Rules fail closed.** If a container refers to a Context, experiment or segment that is missing or disabled, or to a provider that isn't installed, the container is hidden. This is so even when another rule in an OR would pass.
4. **A missing reference blocks publishing. A disabled one doesn't.** An editor may prepare a page before a campaign's Context is switched on.
5. **A container without rules always matches,** and so does a plain component in the variants slot. Anything below it can never show. The Canvas preview shows those variants dimmed.
6. **An empty variant, or one that fails to render, never matches.** The next one is tried.
7. **AND and OR at two levels.** Rules combine within a group of rules, and those groups combine with each other. Each rule can be negated. There is no deeper nesting. A named Context can hold more complex logic.

### Alternatives considered

- **Best match, by score or number of rules.** An editor couldn't tell which variant wins by looking at the page.
- **Treating a broken rule as false.** With negation, "not in segment X" would become true for everyone when X is deleted, and the variant would show to people it isn't for.
- **Making the Default required.** Showing nothing is sometimes right, for example for a notice meant for one audience.

## Consequences

- **At most one variant shows,** whatever the rules. Each group gives one exposure, which makes the reports and experiments possible.
- **A broken rule is safe but quiet.** Visitors see the Default. Editors find the cause in the Canvas sidebar or with the tool `ccc_validate_condition_group`, and the leaderboard shows a rising share of Defaults.
- **Every variant is built on the server,** including those not chosen, because a container is asked whether it matches while it renders. Only the winner's HTML is sent. Expensive variants cost time on every uncached render.
- **The response varies by the variants considered.** Those below the winner don't add to the cache variations.
- **Hiding content this way isn't access control.** See [ADR-001](adr-001-boolean-eca-models.md).

See [Personalize a Canvas page](../authoring/canvas-personalization.md) for how editors use it.
