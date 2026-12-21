---
title: Drupal Optimize Documentation
tags:
  - overview
---

# Drupal Optimize Documentation

**Drupal Optimize** is a consent-first, cache-safe, zero-warehouse personalization and experimentation stack built natively on **Drupal Canvas**, **Context**, **Visitor Attributes**, **Portable Conditions**, and **Condition Analytics**.

Instead of forcing teams into monolithic enterprise DXPs or warehouse-only experimentation platforms, Drupal Optimize separates visual variant authoring, privacy-first visitor traits, portable `JsonLogic` rule execution, consent-gated analytics, and governed AI/MCP workflows into cleanly decoupled layers.

## Choose Your Guide by Role

| Role | Start Here | Key Modules & Recipes |
| :--- | :--- | :--- |
| **Solution Architects & Evaluators** | [Architecture & Privacy Invariants](overview/architecture.md) | Layered stack, privacy invariants, [Architecture Decisions (ADRs)](decisions/index.md) |
| **Editors & Marketers** | [Canvas Personalization & Sentence Builder](authoring/canvas-personalization.md) | `canvas_conditional_container`, Condition Groups, Sentence Builder, A/B/n weights |
| **Drupal Site Builders** | [Recipes & Installation](site-building/recipes-and-installation.md) & [Visitor Attributes & Mautic](site-building/visitor-attributes-and-mautic.md) | `recipes/optimize*`, `visitor_attributes`, `visitor_attributes_klaro`, `visitor_attributes_mautic`, `optimize_demo` |
| **DevOps & Performance Engineers** | [Portable Conditions & Cloudflare Workers](edge-caching/portable-conditions.md) & [Hardened Analytics Beacon](edge-caching/beacon-architecture.md) | `portable_conditions`, `FACT_CATALOG`, Browser mode, Cloudflare Workers, PHP/Redis beacon |
| **Growth & Analytics Engineers** | [Condition Analytics & MVT](experimentation/analytics-and-mvt.md) & [External Adapters](experimentation/external-adapters.md) | `condition_analytics`, `visitor_attributes_eca`, `condition_analytics_mvt`, GrowthBook, GA4, Matomo, Umami, PostHog |
| **AI Engineers & Site Admins** | [MCP Servers, Tool API & Canvas Page Agent](ai-mcp/mcp-and-agents.md) | `*_tools` submodules, Claude Desktop STDIO & `/mcp` OAuth, `drupal_canvas_page_agent`, `SKILL.md` |
| **QA Engineers & Contributors** | [Consolidated Checkpoints 1–3](qa/checkpoints.md) | End-to-end verification runbooks across Waves 1–7 |

## Three Non-Negotiable Invariants

!!! danger "Security & Privacy Contract"
    1. **Never for Access Control:** Visitor attributes, query parameters, cookies, Mautic segments, and portable rules can all be spoofed by visitors. Never use them to restrict private content, grant roles, or enforce security boundaries.
    2. **Consent Before Capture:** `visitor_attributes` blocks all trait capture, GeoIP lookups, and audience resolution until a consent mode (such as `visitor_attributes_klaro` with `cookie` storage) is configured and evaluated.
    3. **Zero Raw PII Persistence:** `condition_analytics` summary tables, queues, and rate-limiters never persist visitor IP addresses, `User-Agent` strings, or personal identifiers.
