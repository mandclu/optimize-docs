---
title: AI and MCP
tags:
  - ai-mcp
  - canvas_conditional_container
  - visitor_attributes
  - condition_analytics
---

# AI and MCP

**Status:** Available

An AI agent can build personalized pages and experiments for you. "Show a different hero to returning visitors" becomes a draft in Canvas, which you review and publish. There are two ways to use it:

- **In Canvas,** with its AI assistant.
- **From an external program,** such as Claude Desktop or Claude Code, over the Model Context Protocol (MCP).

Both use the same tools and the same permissions. The [tool reference](tool-reference.md) lists them.

None of this is needed for personalization itself. The tools are in separate submodules, so a site without them has no AI code.

## In Canvas

### Install

Apply the [Optimize AI recipe](../site-building/recipes-and-installation.md) after the Optimize recipe:

```bash
composer require 'drupal/optimize_ai:^1.0@beta'
drush recipe ../recipes/optimize_ai
```

It installs the modules, makes the Drupal Canvas Page Agent the main agent of Canvas AI, and lets content editors use the assistant, and Contexts in rules. It doesn't choose an AI provider. Do that yourself:

1. Install a provider module, such as [Anthropic](https://www.drupal.org/project/ai_provider_anthropic) or [OpenAI](https://www.drupal.org/project/ai_provider_openai), and store its API key with the Key module.
2. At `/admin/config/ai/settings`, choose it as the default for **Chat with Tools/Function Calling**.

The model must support tool calling. A small model makes simpler pages and more mistakes.

Editors see the assistant because the recipe gives their role the permission **Use Drupal Canvas AI**. Consider what else it allows:

- Editors send prompts to your AI provider, which may cost money.
- They can save two forms that apply to the whole site: `/admin/config/ai/canvas-ai-settings` and `/admin/config/ai/canvas-ai-agent-selection`.

They can't change the AI provider or create code components. If only administrators should use the assistant, remove the permission from the role. If you applied the recipe before it gave this permission, apply it again, or give the permission yourself.

The tools for multivariate tests and GrowthBook aren't included:

```bash
drush pm:install condition_analytics_mvt_tools
drush pm:install condition_analytics_growthbook_tools
```

### Use

Open a page in Canvas and ask the assistant. Name the component and the audience:

- "Show returning visitors a different headline in the hero."
- "Set up an A/B test of the hero with two headlines. We get 8,000 visitors a week."
- "Which audiences do we already have?"
- "How is the experiment on the pricing table doing?"

The page agent hands these requests to a second agent, the **Personalization agent**. It copies the component into a variant, leaves the original as the Default, and writes draft text for the copy. Then it checks the result. Review the text: where it needed a fact, such as a quote, a price or a name, it leaves a marker that starts with `[PLACEHOLDER]`.

Things to know:

- A request can take a while, and the assistant doesn't show progress. A proxy with a short time limit can stop it.
- The agent stops after 16 steps. Ask for one thing at a time.
- It works only if the main agent is the Drupal Canvas Page Agent. Canvas's other agent, `canvas_agent`, doesn't hand requests on.

Both agents are at `/admin/config/ai/agents`. How they work together, and why, is in [ADR-010](../decisions/adr-010-canvas-agent-delegation.md).

### Help it find the right images

The agent searches your media library by name, alt text and filename. At `/admin/config/content/ccc-tools/media-search` you can add fields, such as tags, and write guidance, such as "Prefer images tagged with the same product as the page."

## From an external program

### Install

The Optimize AI recipe includes what you need. Without it:

```bash
composer require 'drupal/mcp_server:^2.0@beta' 'drupal/mcp_server_tool_bridge:^1.0@beta' 'drupal/canvas_tools:^1.0@beta'
drush pm:install mcp_server_tool_bridge canvas_conditional_container_tools visitor_attributes_tools condition_analytics_tools
```

Each tools module registers its own tools with the MCP server.

### Create an account for it

The server runs as one Drupal account, and that account's permissions decide what it can do. **Don't use an administrator.** Create an account with a role that has only these:

| To | Permission |
| :--- | :--- |
| Edit pages | Edit Canvas Page (`edit canvas_page`) |
| Use Contexts in rules | Use Contexts in conditional containers |
| See results | Access Condition Analytics dashboards |
| Create Contexts | Administer contexts |
| Set up experiments | Administer Condition Analytics |

Leave out **Publish Drupal Canvas Content** (`publish auto-saves`). The Canvas Tools module has a tool that publishes, and this is what stops an agent from using it.

### Connect on your own computer

In a DDEV project, put this in `.mcp.json` for Claude Code. `ai_editor` is the name of the account:

```json
{
  "mcpServers": {
    "drupal": {
      "command": "ddev",
      "args": ["drush", "mcp:server", "ai_editor"]
    }
  }
}
```

Without DDEV, use the absolute path to `vendor/bin/drush` as the command. For a program that doesn't start in the project folder, such as Claude Desktop, see the README of [MCP Server](https://www.drupal.org/project/mcp_server).

Restart the server after you change permissions or install a module. It reads the list of tools only when it starts.

### Connect to a remote site

The MCP server also answers at `/mcp`, for accounts with the permission **Access MCP server**. An external program needs OAuth for that: install [MCP Server OAuth](https://www.drupal.org/project/mcp_server_oauth) and follow its README. It is an alpha release.

### Teach it the workflow

The module comes with a skill, a text that explains to an agent how to personalize a page: which kind of signal to use, in which order to call the tools, and what never to do. It is `.agents/skills/personalize-canvas-page/SKILL.md` in the folder of `canvas_conditional_container_tools`. Copy it to where your program looks for skills. The agent in Canvas has these instructions already.

## What an agent can and can't change

**Changes to pages are drafts.** Visitors see them only after someone publishes them in Canvas. The agent in Canvas has no tool for publishing. See [ADR-004](../decisions/adr-004-human-in-the-loop-publishing.md).

**Some changes aren't drafts.** They take effect at once:

| Tool | What it changes |
| :--- | :--- |
| `context_upsert` | The Context, in every rule that uses it |
| `visitor_attributes_add_allowed_param` | The allowlist |
| `ca_scaffold_experiment` | The experiment's own settings. A new experiment has no effect until the page is published, but a change to one that is running does |
| `ca_freeze_exposures` | The experiment: new visitors no longer join |
| `growthbook_create_experiment_draft`, `growthbook_toggle_feature` | GrowthBook |

If that is a problem, leave out the permission that the tool needs.

!!! danger "Personalization is not access control"
    A visitor can change the signals that rules use. Never let an agent, or anyone else, hide confidential content with a rule. The tools tell the agent this, but it's still up to the person who reviews the draft.

**What the AI provider sees.** The provider receives what you ask and what the tools return: the text of the page, and the names and results of Contexts and experiments. No tool returns data about individual visitors or Mautic contacts.
