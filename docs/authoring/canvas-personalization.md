---
title: Personalize a Canvas page
tags:
  - authoring
  - canvas_conditional_container
  - condition_analytics
---

# Personalize a Canvas page

**Status:** Available

Canvas Conditional Container (`canvas_conditional_container`) adds two components to **Drupal Canvas**. With them, an editor can show different content to different visitors without leaving the Canvas editor.

| Component | What it does |
| :--- | :--- |
| **Conditional container** | Shows what is in its **Content** slot only when its visibility rules pass. |
| **Condition Group** | Shows one of several alternatives. It has a **Variants** slot, checked from top to bottom, and a **Default** slot for when nothing matches. |

Use a Conditional container on its own to show or hide one section. Use a Condition Group when visitors should see one version or another.

!!! warning "Personalization is not access control"
    Most of what the rules read comes from the visitor's own browser: links, cookies, headers. Use the rules to choose content, never to protect it.

New to this? [How personalization works in Drupal](../learn/how-personalization-works.md) explains the idea first.

!!! tip "Do this with AI"
    Ask the assistant in Canvas: "Personalize the hero for returning visitors." It builds the Condition Group and drafts the text, for you to review. See [Build a variant for an audience](../ai-mcp/canvas-assistant.md#build-a-variant-for-an-audience).

## Before you start

- **Permission.** Editors need **Use Contexts in conditional containers**, besides their Canvas permissions. It lets them choose Contexts, not create or change them.
- **At least one Context.** A Context is a named, reusable audience, such as "Returning visitor". A site builder creates them: see [Contexts and conditions](contexts.md). The [Optimize recipe](../site-building/recipes-and-installation.md) comes with a few.

If the site has a role with the machine name `administrator`, installing the module also adds a Context called **Administrator (demo)**, so you can try a rule at once.

## Show a different version to one audience

1. In the Canvas editor, add a **Condition Group** where the section should be. Some themes have a component called "Group"; that is something else.
2. Put the version for everyone in the **Default** slot. To personalize a section the page already has, move that section there.
3. Drop a **Conditional container** into the **Variants** slot, and put the version for your audience in its **Content** slot.
4. Select the container. In the sidebar, under **Visibility rules**, click **+ Add rule group**.
5. In the rule, start typing the name of a Context, and choose it from the suggestions.
6. Read the summary sentence at the top of the rules, such as "Visible when Returning visitor is active".
7. Repeat steps 3 to 6 for other audiences. Put the most specific one first.
8. Publish, then check the page in a private window.

!!! tip "Fill the Default slot"
    Visitors nothing is known about see **Default**. That is common for first-time visitors and for visitors who haven't given consent. Leave it empty only if the section should disappear for them.

## How the rules work

A rule says that a condition **is** or **is not** active. Rules sit in rule groups:

- **Within a rule group**, all rules are joined the same way: "Match **ALL (AND)** of" or "Match **ANY (OR)** of". Click it, or the **AND | OR** between two rules, to switch.
- **Between rule groups**, choose **All match** or **Any matches** at the top.
- **To negate a rule**, click `is` at the start of the rule. It changes to `not`, and the rule turns red. Click again to change it back.
- **With no rules**, a container always shows its content.
- **The same condition twice** in one rule group is refused.

The buttons on a rule duplicate or remove it.

Most rules use a Context. Other modules add choices to the same field:

| Suggestion | Comes from |
| :--- | :--- |
| A Context | Canvas Conditional Container |
| A version in an A/B test | [Condition Analytics](../experimentation/analytics-and-mvt.md) |
| A GrowthBook feature or variation | [GrowthBook adapter](../experimentation/adapters/growthbook.md) |
| A PostHog feature flag | [PostHog adapter](../experimentation/adapters/posthog.md) |
| A Mautic segment or tag | [Visitor Attributes Mautic](../site-building/visitor-attributes-and-mautic.md) |

### Which variant shows

A Condition Group checks its variants from the top and stops at the first match.

| Case | What visitors see |
| :--- | :--- |
| No variant matches | Default |
| No variant matches, and Default is empty | Nothing |
| A container without rules | It always matches, so nothing below it ever shows |
| Another component directly in **Variants** | It always matches too. Put only Conditional containers there |
| A container whose Context is disabled | It never matches. The group goes on to the next variant |

### Missing and disabled Contexts

A rule can point to a Context that was deleted or switched off. Either way the container is hidden from visitors, even if another rule in it would pass. The two differ in the editor:

- **A missing Context blocks publishing.** Choose another one, or remove the rule.
- **A disabled Context doesn't.** You can publish the page, and the container shows again once the Context is enabled.

In both cases the container's badge says "Hidden on the live site until fixed", with the name of the Context.

## What the editor shows

The editor always shows every variant and the Default, because it can't know which visitor to be. To help you read the page:

- Each variant has a badge with its number and its rules.
- When a variant always matches, the group's badge warns that the ones below it never show, and they are grayed out. You can still edit them.
- After you drag a variant, its number and the warnings are updated a moment later.

With Twig debugging on, the live page has HTML comments that say which variant was chosen and why. They name your Contexts, so keep Twig debugging off in production.

## Where the rules are evaluated

By default Drupal evaluates the rules while it builds the page. With [Portable Conditions](../edge-caching/portable-conditions.md) (`portable_conditions`) installed, **Evaluate on** offers a choice for each container:

| Option | What happens | Good for |
| :--- | :--- | :--- |
| **Server (default)** | Drupal decides. Only the chosen version is sent. | Every kind of rule |
| **Edge (Cloudflare Worker)** | A Worker in front of the site decides. | Busy sites behind Cloudflare, once a site builder has set it up |
| **Browser (cached HTML)** | Every version is sent, and a script shows one. Works only for variants of a Condition Group. | Keeping pages in the page cache |

!!! warning "Browser evaluation exposes every version"
    Visitors can read all the variants and the rules in the page source.

Each rule has a badge:

- **Edge-ready:** the rule can also be evaluated at the edge or in the browser.
- **Server-only:** it can't. Rules on roles and paths, A/B tests, latest-touch campaigns and site parameters are server-only.

A container with one server-only rule is evaluated by Drupal, whatever you choose.

A **Warning** under a rule explains a side effect. The common ones:

- Rules on visitor attributes that Drupal evaluates keep the page out of Internal Page Cache. Avoid them in a header, footer or other region that is on every page.
- Some CDNs remove `utm_*` parameters before the request reaches Drupal.
- Location rules never match in the browser, so Default shows.

## Use a container in an A/B test

With Condition Analytics installed, a container can stand for one version of an experiment.

1. An administrator creates the experiment, with its versions and their shares of the traffic, such as 80/20 or 70/20/10.
2. Add a Condition Group. Leave the control version in **Default**, or give it a container of its own.
3. Add one Conditional container per other version, and in its rule choose that version, such as "Pricing test: Variant A (50%)".

A visitor who has given consent keeps the same version, in a cookie that lasts 30 days. A visitor who hasn't always sees the control version, or Default if control has no container. See [Condition Analytics and MVT](../experimentation/analytics-and-mvt.md) for creating the experiment and reading the results.

## Related pages

- [Contexts and conditions](contexts.md)
- [Troubleshooting](../help/troubleshooting.md)
- [Use the AI assistant in Canvas](../ai-mcp/canvas-assistant.md)
