---
title: "ADR-002: JsonLogic Over CEL for Portable Conditions"
tags:
  - adr
  - portable_conditions
  - jsonlogic
---

# ADR-002: JsonLogic Over CEL for Portable Conditions

**Status:** Accepted. The handling of missing facts changed later: see [What changed](#what-changed).

## Context

`portable_conditions` compiles Drupal Context rules so that PHP, JavaScript in the browser and Cloudflare Workers can all evaluate them. All three must give the same answer, or a visitor would see a different variant depending on where the page came from.

That needs one expression format with an evaluator for each runtime. Two were tested with the same 17 cases:

- **JsonLogic:** `jwadhams/json-logic-php` 1.5.1 and `json-logic-js` 2.0.5
- **CEL** (Common Expression Language): `carthage-software/cel-php` 2.0.1 and `@marcbachmann/cel-js` 8.0.0

| Measure | JsonLogic | CEL |
| :--- | :--- | :--- |
| PHP 8.5.11, 1,000 nested evaluations | **18.98 ms** | 312.58 ms |
| V8, 1,000 nested evaluations | **6.10 ms** | 10.29 ms |
| Cloudflare `workerd`, 1,000 nested evaluations | **8 ms** | 10 ms |
| JavaScript size, unminified | **14,844 bytes** | 232 KB |
| Packages the PHP library pulls in | **0** | 7 |

Both gave the same answers across runtimes in all 17 cases.

## Decision

Use **JsonLogic**, in an envelope with a version number.

Six choices were made with it, because they are costly to change later:

1. **Format:** JsonLogic.
2. **Packaging:** a module of its own. The compiler needs Context, containers and visitor attributes, and none of those should depend on it.
3. **Visitor facts in the browser:** a second, readable cookie, named `visitor` by default and off by default. The signed `HttpOnly` cookie stays as it is.
4. **Missing facts:** never guessed. A rule that can't be answered says so, and the runtime falls back.
5. **Versioning:** each envelope has a `version` field. A runtime that doesn't know the version treats the rule as unanswerable.
6. **First edge runtime:** Cloudflare Workers. Varnish can't run the evaluator.

## Consequences

- **The mapping is direct.** AND, OR and NOT in the rule builder become `and`, `or` and `!`. No text is parsed.
- **JsonLogic on its own isn't safe enough.** A wrapper around each evaluator handles these hazards:

    | Hazard | What we do |
    | :--- | :--- |
    | Negating a missing value gives true, so a rule would pass for unknown visitors | Missing facts are tracked, not passed to JsonLogic |
    | Loose equality differs between PHP and JavaScript (`"" == 0`) | Only `===` and `!==` are allowed |
    | `in` converts types | Lists must hold one type |
    | Letter case | Country and continent are upper case; campaign, device and query values are lower case |
    | Time zones | Times are UTC integers |

- **The visitor's clock is trusted in the browser.** A rule about time can be wrong by as much as the visitor's clock is.
- **Rules are public** in browser mode. They can't protect content.

## What changed

The first design listed the facts a rule needs, in `required_facts`, and answered "missing" as soon as one was absent. That gave up too often: in "campaign is spring OR device is mobile", a missing device doesn't matter when the campaign is spring.

The evaluators now use three-valued logic: true, false and missing. A missing fact makes the answer missing only if it could change it. `required_facts` stays in the envelope.

The fallback depends on where the rule runs. In the browser, a missing answer shows the Default, because the page is already with the visitor. At the edge, Drupal evaluates the rule.

## References

- [FACT_CATALOG.md](https://git.drupalcode.org/project/portable_conditions/-/blob/1.0.x/FACT_CATALOG.md): every fact, its type and where it is available
- [Portable Conditions and Cloudflare Workers](../edge-caching/portable-conditions.md)
