---
title: "ADR-001: Why Boolean-Returning ECA Models Are Non-Priority"
tags:
  - adr
  - eca
  - context
  - canvas_conditional_container
---

# ADR-001: Why Boolean-Returning ECA Models (Views-Access Pattern) Are Non-Priority

**Status:** Accepted

## Context

An earlier architectural proposal suggested allowing site builders to author custom **ECA (Event-Condition-Action)** models that return a boolean—mirroring ECA's Views access integration—as an alternative to **Drupal Context** entities for deciding whether a `canvas_conditional_container` variant renders.

## Decision

Boolean-returning ECA models are **intentionally non-priority** as a Context alternative and are reserved at most as a `server-only` escape hatch.

- `visitor_attributes_eca` remains focused on **event-driven conversion attribution** (stamping Webform submissions, Commerce orders, and User registrations) and **privacy erasure** (`visitor_attributes_eca.erasure`).
- Compiling ECA conditions into portable rules is planned, not built. It would first sort ECA's condition plugins into those that depend only on the visitor and those that depend on an event or a token.

## Consequences (Five Reasons)

1. **Loss of Editorial Transparency & Attribution Labels:** Opaque boolean ECA models bypass the Sentence Builder UI, live plain-English summary headers, Canvas layer-tree labels, Twig debug explanations, and `condition_analytics`'s `matched_provider_rule` labels.
2. **Weaker Pre-Publish Guardrails:** Static validation (`ccc_validate_condition_group`) cannot inspect arbitrary procedural ECA models to catch unreachable variants or site-wide `visitor_attributes` cache invalidation.
3. **Cache Penalties:** Because arbitrary ECA models rely on procedural actions, tokens, and event state rather than `JsonLogic`, they cannot compile for Browser JS or Cloudflare Workers, forcing `server-only` origin execution.
4. **AI & MCP Tooling Friction:** External MCP clients and `drupal_canvas_page_agent` rely on compact, progressive-discovery Context tools (`context_list`, `context_upsert`, `ccc_set_container_rules`) rather than heavy, token-intensive ECA model discovery.
5. **Security Mental-Model Risk:** Borrowing Views' access-control pattern risks blurring the non-negotiable invariant that visitor traits, cookies, and query parameters can be spoofed and must **never** be used for access control.
