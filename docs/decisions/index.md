---
title: Architecture & Design Decisions (ADRs)
tags:
  - adr
  - architecture
---

# Architecture & Design Decisions (ADRs)

These Architectural Decision Records document settled design boundaries across Drupal Optimize so contributors do not re-litigate trade-offs or introduce patterns that break caching, privacy, or AI governance.

| ADR | Title | Status |
| :--- | :--- | :--- |
| [ADR-001](adr-001-boolean-eca-models.md) | Why Boolean-Returning ECA Models (Views-Access Pattern) Are Non-Priority | Accepted |
| [ADR-002](adr-002-jsonlogic-over-cel.md) | `JsonLogic` (`version: 1`) Over CEL for Portable Conditions | Accepted |
| [ADR-003](adr-003-hardened-beacon-deferral.md) | Deferring the Hardened Beacon Micro-Endpoint Until `portable_conditions` | Accepted |
| [ADR-004](adr-004-human-in-the-loop-publishing.md) | Human-in-the-Loop Publishing & Zero Autonomous Winner Promotion | Accepted |
