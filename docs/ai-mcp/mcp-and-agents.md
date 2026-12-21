---
title: MCP Servers, Tool API & Canvas Page Agent
tags:
  - ai-mcp
  - canvas_conditional_container
  - visitor_attributes
  - condition_analytics
---

# MCP Servers, Tool API & Canvas Page Agent

Drupal Optimize keeps core personalization and analytics modules free of AI dependencies by isolating **Tool API (`drupal/tool`)** plugins in optional `*_tools` submodules. Every tool is exposed both to external MCP clients (via `mcp_server` + `mcp_server_tool_bridge`) and to Canvas's in-UI `drupal_canvas_page_agent` (via `tool_ai_connector` and `ai_agents`).

## Tool API Submodules & Progressive Discovery

Rather than dumping 30,000+ tokens of schema context into every prompt, the `*_tools` submodules use **compact progressive discovery**:

| Submodule | Provided `#[Tool]` Plugins | Purpose |
| :--- | :--- | :--- |
| `canvas_conditional_container_tools` | `context_list`, `context_get`, `context_list_condition_plugins`, `context_upsert`, `ccc_list_visibility_providers`, `ccc_set_container_rules`, `ccc_validate_condition_group` | Discover/upsert Contexts (auto-lowercasing query params), configure container rules in Canvas auto-save, and validate for missing Contexts, unreachable variants, or cache/CDN caveats. |
| `visitor_attributes_tools` | `visitor_attributes_get_config`, `visitor_attributes_add_allowed_param` | Inspect `consent_active` state and safely extend parameter allowlists. |
| `visitor_attributes_mautic_tools` | `mautic_check_connection`, `mautic_list_segments` | Verify Mautic credentials/webhook/consent parity/circuit-breaker health and list `segment:<alias>` / `tag:<name>` targets without exposing PII. |
| `condition_analytics_tools` | `ca_estimate_sample_size`, `ca_scaffold_experiment`, `ca_freeze_exposures`, `ca_get_experiment_results`, `ca_propose_winner` | Size A/B/n tests, scaffold draft `ab_experiment` entities (and optional GrowthBook drafts), freeze exposures, inspect SRM/guardrail audits, and draft "promote winner" Canvas auto-saves. |
| `condition_analytics_mvt_tools` | `mvt_estimate_power`, `mvt_scaffold_container`, `mvt_check_readiness` | Check the `>50,000` weekly conversions benchmark, atomically scaffold MVT containers/variants, and evaluate the Four-Gate Winner Readiness Checklist. |

## Connecting External MCP Clients (Claude Desktop)

Each `*_tools` submodule ships `McpToolConfig` entities in `config/optional/` exposing tools as `tool_api__<id>`.

=== "STDIO Transport (Local DDEV)"

    ```bash
    drush mcp:server <uid>
    ```
    Run as a non-UID-1 editorial user holding the required permissions (`use contexts in conditional containers`, `administer contexts`, `administer condition analytics`, and Canvas edit permissions).

=== "OAuth HTTP Transport (`/mcp`)"

    Enable `mcp_server_oauth` alongside `mcp_server` and `mcp_server_tool_bridge` to expose `/mcp` over OAuth-authenticated HTTP for remote MCP clients.

## In-UI Canvas Page Agent & `personalize-canvas-page` Skill

- **`drupal_canvas_page_agent` Wiring:** `canvas_conditional_container_tools` ships concise `canvas_ai.component_description.settings.yml` defaults and configures `ai_context` (`max_tokens: 10000` with automatic injection disabled) so `drupal_canvas_page_agent` delegates personalization requests to `canvas_tools` + `canvas_conditional_container_tools` instead of misrouting to `canvas_component_agent`.
- **Shipped Agent Skill:** `.agents/skills/personalize-canvas-page/SKILL.md` encodes:
  1. The **Signal-Selection Tree** (Condition Query vs. Visitor Attributes vs. Mautic vs. server-side Contexts).
  2. The **8-Step Non-Destructive Wrapping Workflow** (preserving the original component in the Condition Group's `default` slot).
  3. **Anti-Spoofing & Publish Guardrails** (never use visitor signals for access control; never auto-publish; never call `ca_propose_winner` when SRM or guardrail breaches are active).

!!! danger "Draft-Only Isolation & `checkAccess()`"
    All write tools (`ccc_set_container_rules`, `ca_scaffold_experiment`, `ca_propose_winner`, `mvt_scaffold_container`) write **strictly to Canvas's entity-keyed auto-save draft store** and enforce non-UID-1 `checkAccess()` checks. Publishing live always requires a human holding `publish auto-saves`. See [ADR-004](../decisions/adr-004-human-in-the-loop-publishing.md).
