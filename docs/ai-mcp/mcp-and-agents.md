---
title: AI and MCP overview
tags:
  - ai-mcp
  - canvas_conditional_container
  - visitor_attributes
  - condition_analytics
---

# AI and MCP overview

**Status:** Available

You can ask an AI agent to build personalized pages and experiments for you. "Show a different hero to returning visitors" becomes a draft in Canvas, which a person reviews and publishes.

None of this is needed for personalization itself. The tools are in separate submodules, so a site without them has no AI code.

## What it can help with

- **Make variants.** The slow part of personalization is often writing another version for each audience. The agent copies a component, sets the rule, and drafts the text.
- **Set up tests.** It works out how many visitors an A/B test needs, creates the experiment and builds the versions.
- **Read results.** It reports how a test is doing, with warnings, and can prepare the winner as a draft.
- **Answer questions,** such as "Which audiences do we already have?"
- **Check the setup,** for example whether a rule can ever match, or whether Mautic is connected.

It doesn't decide what is worth personalizing or testing. For that, see [Planning a personalization campaign](../learn/planning-a-campaign.md) and [A/B testing basics](../learn/ab-testing-basics.md).

## Choose a route

There are two ways to use it. Both use the same Optimize tools, and both can do only what the Drupal account they work as may do.

| | [The assistant in Canvas](canvas-assistant.md) | [An outside program over MCP](connect-over-mcp.md) |
| :--- | :--- | :--- |
| **What it is** | A chat panel in the Canvas editor | A program such as Claude Desktop or Claude Code, connected with the Model Context Protocol (MCP) |
| **Best for** | Work on the page you have open | Work on many pages, or with files on your computer |
| **Who it suits** | Content creators | Site builders and developers |
| **Works as** | You, with your permissions | One account that you choose for it |
| **AI model** | The provider your site uses | The one the program uses |
| **To set up** | [An AI provider and the recipe](canvas-assistant.md#set-it-up) | [An account, and a connection on each computer](connect-over-mcp.md#install) |

Start with the assistant in Canvas if you're not sure. A site can have both.

## What an agent can and can't change

**Changes to pages are drafts.** Visitors see them only after someone publishes them in Canvas. The agent in Canvas has no tool for publishing. An outside program does have one, and [the permissions of its account](connect-over-mcp.md#create-an-account-for-it) are what stop it. See [ADR-004](../decisions/adr-004-human-in-the-loop-publishing.md).

**Some changes aren't drafts.** They take effect at once:

| Tool | What it changes |
| :--- | :--- |
| `context_upsert` | The Context, in every rule that uses it |
| `visitor_attributes_add_allowed_param` | The allowlist |
| `ca_scaffold_experiment` | The experiment's own settings. A new experiment has no effect until the page is published, but a change to one that is running does |
| `ca_freeze_exposures` | The experiment: new visitors no longer join |
| `growthbook_create_experiment_draft`, `growthbook_toggle_feature` | GrowthBook |

If that is a problem, leave out the permission that the tool needs. The [tool reference](tool-reference.md) lists every tool with its permission.

!!! danger "Personalization is not access control"
    A visitor can change the signals that rules use. Never let an agent, or anyone else, hide confidential content with a rule. The tools tell the agent this, but it's still up to the person who reviews the draft.

## What the AI provider sees

The provider receives what you ask and what the tools return: the text of the page, and the names and results of Contexts and experiments. No Optimize tool returns data about individual visitors or Mautic contacts.
