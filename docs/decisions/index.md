---
title: Architecture Decisions
tags:
  - adr
  - architecture
---

# Architecture Decisions

These records explain why Drupal Optimize is built as it is: the problem, what was decided, what else was considered and what follows from it. Read the one that applies before you propose a different approach.

A decision that changed says so, and describes where it ended up. For how the parts fit together today, see [Architecture](../overview/architecture.md).

| ADR | In short | Status |
| :--- | :--- | :--- |
| [ADR-001: Boolean-returning ECA models](adr-001-boolean-eca-models.md) | Contexts, not ECA models, decide what shows | Accepted |
| [ADR-002: JsonLogic over CEL](adr-002-jsonlogic-over-cel.md) | One rule format for PHP, the browser and the edge | Accepted, revised |
| [ADR-003: The hardened beacon](adr-003-hardened-beacon-deferral.md) | How cached pages report exposures safely | Accepted; deferred, then shipped |
| [ADR-004: Human-in-the-loop publishing](adr-004-human-in-the-loop-publishing.md) | Tools write drafts, people publish | Accepted |
| [ADR-005: Condition Group semantics](adr-005-condition-group-semantics.md) | The first match wins, and broken rules hide content | Accepted |
| [ADR-006: Vendor-neutral analytics sinks](adr-006-vendor-neutral-sinks.md) | One module for each vendor, and no visitor IDs in Drupal | Accepted |
| [ADR-007: Where seen variants are stored](adr-007-seen-variant-storage.md) | In a signed cookie, not a session | Accepted, extended |
| [ADR-008: Asynchronous Mautic lookup](adr-008-mautic-async-lookup.md) | Rendering never waits for Mautic | Accepted |
| [ADR-009: Depending on Mautic Audiences](adr-009-mautic-audiences-dependency.md) | Reuse and improve existing modules | Accepted |
| [ADR-010: Canvas agent delegation](adr-010-canvas-agent-delegation.md) | A separate agent for personalization | Accepted |
| [ADR-011: Audiences as yes or no attributes](adr-011-audiences.md) | Any marketing tool, one named attribute for each audience | Accepted |
