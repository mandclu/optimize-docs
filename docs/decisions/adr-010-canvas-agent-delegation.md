---
title: "ADR-010: Canvas Agent Delegation"
tags:
  - adr
  - ai-mcp
  - canvas_conditional_container
---

# ADR-010: Canvas Agent Delegation

**Status:** Accepted

## Context

Canvas has an AI assistant for building pages, the agent `drupal_canvas_page_agent`. Editors should be able to ask it for personalization and experiments too.

At first, each Optimize tools module added its tools and instructions to that agent's stored configuration. This had several problems:

- The agent ended up with about 40 tools, which made it slower, more expensive and more likely to choose the wrong one.
- Instructions from different modules overlapped, and depended on the order in which modules were installed.
- A Canvas update could overwrite the changes, and uninstalling a module left its changes behind.

## Decision

**Give personalization its own agent, and let the page agent call it as a tool.** The agent is `optimize_personalization_agent`. The page agent gets one more tool, not forty.

**Change the page agent only with overrides.** The AI Agents module has a configuration entity for this, `ai_agent_override`. It adds tools and instructions in memory when the agent runs. Optimize never writes to the page agent's stored configuration.

**One hub, several satellites:**

- **The hub** is `canvas_conditional_container_tools`. It has the personalization agent, two overrides that tell the page agent when to hand a request on, and one that connects AI Context.
- **The satellites** are `condition_analytics_tools`, `condition_analytics_growthbook_tools`, `condition_analytics_mvt_tools` and `visitor_attributes_mautic_tools`. Each adds one override with its tools and instructions to the personalization agent.
- The first three require the hub. The Mautic tools work without it for MCP clients, and the status report says so when the hub is missing.

**The agent drafts and never publishes.** It has no publishing tool. It has a limit of 16 steps for each request.

**One supported setup.** Canvas must use `drupal_canvas_page_agent` as its main agent. The `optimize_ai` recipe sets this.

### Alternatives considered

- **Changing the tools from code while the agent runs.** It works, but administrators can't see it, and labels and descriptions weren't applied.
- **Saving the tools in the page agent, and restoring them later.** This loses any changes made in between.
- **Making the personalization agent a choice in Canvas's tool menu.** Canvas has a fixed list of agents there, and editors would have to know when to switch.
- **Replacing Canvas's main agent.** Editors would lose Canvas's own page building.

If delegation ever stops working, the fallback is an override that adds the tools straight to the page agent.

## Consequences

- **Installing and uninstalling is clean, in any order.** The overrides are optional configuration that is added when what they need is there. Administrators can see them, and turn them off, at `/admin/config/ai/agents`.
- **Canvas updates don't undo the integration,** because its own configuration isn't changed. One override replaces a known sentence in the page agent's instructions. If Canvas changes that sentence, that override does nothing, and the other still applies.
- **The editor reloads after a change.** Canvas doesn't notice drafts written by tools, so a small script in the hub reloads the editor when the assistant finishes.
- **Users are offered only what they may use.** Tools that the user's permissions rule out are left out, and every tool checks access again when it runs.

Some limits come from the AI Agents module and Canvas:

- The personalization agent does all its work in one web request, without showing progress. A proxy with a short time limit can end a long request.
- If it fails, the editor sees only a general message.
- It receives only the text that the page agent passes on, not the conversation or any attached images.
- Its closing message can appear twice.
- If an administrator saves the page agent's form, the added tool is stored with it. Uninstalling the hub removes it.

See [MCP servers and the page agent](../ai-mcp/mcp-and-agents.md).
