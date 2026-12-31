---
title: Connect an AI program over MCP
tags:
  - ai-mcp
  - site-building
  - canvas_conditional_container
  - condition_analytics
---

# Connect an AI program over MCP

**Status:** Available

The Model Context Protocol (MCP) lets an AI program outside Drupal use the tools of your site. The program can be one you already work with, such as Claude Desktop or Claude Code. It gets the same Optimize tools as [the assistant in Canvas](canvas-assistant.md), and those of the [Canvas Tools](https://www.drupal.org/project/canvas_tools) module for creating and editing pages.

This page is for site builders and developers.

## When to use it

Use an outside program when:

- **the work covers many pages.** The assistant in Canvas works on the page you have open;
- **the information is on your computer,** such as a campaign plan in a spreadsheet or a brief in a document;
- **you want to follow each step.** Many programs show each tool call, and can ask before they make it;
- **your site has no AI provider.** The program uses its own model and subscription.

Use the assistant in Canvas when you want to change one page while you look at it, or when the people doing the work are editors. They need nothing on their computer, and each of them works with their own permissions.

## Example tasks

Name the pages, the audience and what should differ. Ask for a plan first when a request touches more than one page.

- **One audience on several pages.** "On the pages Pricing, Product tour and Contact, show newsletter visitors a different hero headline. Show me the headlines before you change anything."
- **From a campaign plan.** "Read `spring-campaign.csv`. For each campaign, tell me whether we have a Context for it, and whether its name is on the allowlist. Don't create anything yet."
- **A review.** "Go through our landing pages, check each Condition Group, and list the problems by page."
- **An overview of tests.** "Which pages have an A/B test? For each, give me its status, the warnings, and how far it is from its planned sample."

These follow from what the tools can do. How well a program carries them out depends on its model, so check the first results closely.

The last two only read, so they are a good way to start.

## Install

The Optimize AI recipe includes what you need. See [Set it up](canvas-assistant.md#set-it-up). Without it:

```bash
composer require 'drupal/mcp_server:^2.0@beta' 'drupal/mcp_server_tool_bridge:^1.0@beta' 'drupal/canvas_tools:^1.0@beta'
drush pm:install mcp_server_tool_bridge canvas_conditional_container_tools visitor_attributes_tools condition_analytics_tools
```

Each tools module registers its own tools with the MCP server. The tools for multivariate tests and GrowthBook are separate:

```bash
drush pm:install condition_analytics_mvt_tools
drush pm:install condition_analytics_growthbook_tools
```

## Create an account for it

The server runs as one Drupal account, and that account's permissions decide what it can do. **Don't use an administrator.** Create an account with a role that has only these:

| To | Permission |
| :--- | :--- |
| Edit pages | Edit Canvas Page (`edit canvas_page`) |
| Use Contexts in rules | Use Contexts in conditional containers |
| Search for images | View media |
| See results | Access Condition Analytics dashboards |
| Create Contexts | Administer contexts |
| Set up experiments | Administer Condition Analytics |

Leave out **Publish Drupal Canvas Content** (`publish auto-saves`). The Canvas Tools module has a tool that publishes, and this is what stops an agent from using it. Leave out the permission to delete Canvas pages too: that tool deletes a page at once, and it can't be undone.

Drupal records the changes under this account, not under the person who asked.

## Connect on your own computer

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

To check the connection, ask: "Which audiences does the site have?" The answer should list your Contexts.

## Connect to a remote site

The MCP server also answers at `/mcp`, for accounts with the permission **Access MCP server**. An external program needs OAuth for that: install [MCP Server OAuth](https://www.drupal.org/project/mcp_server_oauth) and follow its README. It is an alpha release.

## Teach it the workflow

The module comes with a skill, a text that explains to an agent how to personalize a page: which kind of signal to use, in which order to call the tools, and what never to do. It is `.agents/skills/personalize-canvas-page/SKILL.md` in the folder of `canvas_conditional_container_tools`. Copy it to where your program looks for skills. The agent in Canvas has instructions of its own.

## Stay in control

- **A page change is a draft.** Open the page in Canvas and go through the [review checklist](canvas-assistant.md#check-before-you-publish) before you publish.
- **[Some changes aren't drafts](mcp-and-agents.md#what-an-agent-can-and-cant-change),** such as a change to a Context.
- **Let your program ask before it writes.** The tools tell it which of them only read, so many programs can allow those and ask about the rest.
- **Try it on a copy of the site first.**

If a tool is missing or refused, see [Troubleshooting](../help/troubleshooting.md#the-ai-assistant-doesnt-personalize). For every tool, its inputs and its permission, see the [tool reference](tool-reference.md).
