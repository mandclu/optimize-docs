---
title: "ADR-002: JsonLogic (v1) Over CEL for Portable Conditions"
tags:
  - adr
  - portable_conditions
  - jsonlogic
---

# ADR-002: `JsonLogic` (`version: 1`) Over CEL for Portable Conditions

**Status:** Accepted (Phase 0 Benchmark Verified)

## Context

`portable_conditions` needs a single, versioned expression format to compile Drupal `Context` rules for identical execution across **PHP**, **Browser JavaScript**, and **Cloudflare Workers** (`workerd`). Phase 0 benchmarked **JsonLogic** (`jwadhams/json-logic-php` 1.5.1 / `json-logic-js` 2.0.5) against **CEL** (`carthage-software/cel-php` 2.0.1 / `@marcbachmann/cel-js` 8.0.0) across PHP 8.5.11, V8, and `workerd` (`wrangler` 4.173.1).

## Decision

Select **`JsonLogic`** wrapped in a versioned (`"version": 1`) rule envelope with a thin normalization guard and an upfront `required_facts` list.

| Metric | JsonLogic | CEL |
| :--- | :--- | :--- |
| **PHP 8.5.11 (1,000 nested evals)** | **18.98 ms** | 312.58 ms |
| **Browser JS / V8 (1,000 nested evals)** | **6.10 ms** | 10.29 ms |
| **Cloudflare Worker `workerd` (1,000 nested evals)** | **8 ms** | 10 ms |
| **Browser JS bundle (unminified)** | **~14.5 KB** (`14,844` bytes) | 232 KB (`lib/`) |
| **PHP Composer dependencies** | **0** | 7 transitive packages |

## Consequences

- **1:1 AST Mapping:** JsonLogic's `{"and": [...]}`, `{"or": [...]}`, and `{"!": ...}` map directly to CCC's binary-combinator Sentence Builder AST without string parsing.
- **Mandatory `required_facts` Guard:** Raw JsonLogic evaluates `!(null in ["DE", "FR"])` as `true` and `null <= 100` as `true`. Every compiled rule declares `required_facts` from `FACT_CATALOG.md`, and every runtime wrapper returns `"missing"` (falling back to server evaluation) if any required fact is absent or `null`.
- **Strict Operators & Canonical Normalization:** The compiler emits strict `===` / `!==` (never `==` / `!=`), enforces homogeneous types, normalizes `geo.*` to uppercase and `visitor.*` / `device.*` / `request.query.*` to lowercase, and represents `time.*` as UTC integers.
