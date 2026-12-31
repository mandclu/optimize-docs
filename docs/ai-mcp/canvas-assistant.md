---
title: Use the AI assistant in Canvas
tags:
  - ai-mcp
  - authoring
  - canvas_conditional_container
  - condition_analytics
---

# Use the AI assistant in Canvas

**Status:** Available

Canvas has an AI assistant: a chat panel next to the page you're editing. With the Optimize tools installed, it can also personalize a component for an audience, set up an A/B test, and tell you how a test is doing.

This page is for content creators. If the assistant isn't there yet, a site builder can [set it up](#set-it-up).

## Before you start

- **Know the idea.** [How personalization works in Drupal](../learn/how-personalization-works.md) explains audiences, variants and the Default. The [glossary](../help/glossary.md) explains single words.
- **Open the page in Canvas,** then open the AI panel with the button that says **Open AI Panel** when you point at it.
- **Remember that it writes drafts.** It changes the draft of the page you have open. It can't publish. Visitors see nothing new until a person publishes the page. Two things don't wait for that: a change to an audience, and to an experiment that already runs.

The assistant works with your own permissions, so it can do for you only what you may do yourself. With the Content editor role as the recipes set it up:

| You want to | Permission | Content editor |
| :--- | :--- | :--- |
| Personalize a component for an audience that exists | Edit Canvas Page, Use Contexts in conditional containers | Yes |
| See the results of a test | Access Condition Analytics dashboards | Yes |
| Draft the winner of a test | The three above | Yes |
| Create a new audience | Administer contexts | No |
| Set up a test, or stop new visitors from joining one | Administer Condition Analytics | No |
| Publish | Publish Drupal Canvas Content | No |

If you ask for something you may not do, it should say so. Ask a site builder for that part.

## Build a variant for an audience

**What you need:** a page with the component on it, and an audience. In Drupal an audience is a **Context**. To see which ones exist, ask "Which audiences do we already have?"

**Ask,** for example:

> Personalize the hero for newsletter visitors. Change the headline to "Thanks for reading our newsletter" and keep everything else the same.

**What the assistant does:**

1. It finds the component on the page, and the audience in the list of Contexts. If no Context fits, it creates one, if you're allowed to.
2. It puts the component in a Condition Group. The original stays, as the **Default** for everybody else.
3. It makes a full copy for the audience, in a Conditional container with the rule.
4. It changes the copy as you asked. If you didn't say what should differ, it drafts a new text. It changes images, links and prices only when you ask.
5. It checks that the rules can work.

**What you see:** a short answer that says what changed and what to review. The editor reloads, and shows both versions where the component was.

**What to check:**

- The **Default** is still what it was.
- The audience in the rule is the one you meant. Read the summary sentence at the top of **Visibility rules**.
- The new text is right. It was written by a machine that doesn't know your offer.

If the audience doesn't exist and it can't find anything close, the assistant should build nothing. It then offers another audience, or asks you to describe the one you mean.

## Set up an A/B test

**What you need:** the permission **Administer Condition Analytics**, and a plan: what you change, what you want more of, and how many visitors you have. [A/B testing basics](../learn/ab-testing-basics.md) helps you make one.

**Ask,** for example:

> Set up an A/B test of the hero with two headlines: the one we have, and "Plan your week in ten minutes". We want more form submissions. The page gets 8,000 visitors a week, about 3% of them fill in the form, and an improvement of 20% would be worth it. Split the visitors 50/50.

**What the assistant does:**

1. It calculates how many visitors the test needs, and about how long that takes.
2. It creates the experiment. The original component is the **control** version.
3. It makes a full copy for each other version, and changes the text.

**What you see:** the versions in a Condition Group where the component was, and an answer with the expected duration.

**What to check:**

- **The numbers behind the estimate.** If you leave out your visitors, conversion rate or the improvement you hope for, the assistant may fill in a guess. The estimate is then worth no more than the guess.
- **What counts as success.** It can be form submissions, orders or new accounts. If you don't say, it is form submissions. An A/B test doesn't measure clicks. Note that [all forms count](../experimentation/eca-conversions.md#what-counts-as-a-conversion).
- **The experiment itself,** at `/admin/config/services/condition-analytics/experiments`: the planned number of visitors, the minimum of 14 days, and the division of the traffic.
- **Only one thing differs** between the versions, unless you meant otherwise.

The experiment is saved at once, as active, but it has no visitors until the page is published.

!!! warning "Don't use the assistant to change a test that is running"
    A change to an existing experiment takes effect at once, without a draft. If you want to test something else, set up a new test.

With the [extra tools](#set-it-up), it can also build a multivariate test, which tries several things at once. Most sites don't have enough visitors for one: see [Multivariate and advanced testing](../learn/advanced-testing.md).

## Get the results, and propose a winner

**What you need:** the page with the test open in the editor. The assistant finds the test by the component it is on.

**Ask,** for example:

> How is the test on the hero doing? Is there enough data to decide?

**What the assistant does:** it finds the test, and reads the same results as [the reports](../experimentation/analytics-and-mvt.md#read-the-result). Nothing changes.

**What you see:** the visitors and conversions of each version, whether one is ahead, and any warnings. **Directional** means that the planned number of visitors or days isn't reached yet: it's too early to decide.

When the test is done, **ask:**

> Draft the winner of the hero test.

The assistant doesn't choose. Drupal checks the results, and refuses if:

- no version is clearly better than control;
- the traffic wasn't divided as planned (a *sample mismatch*);
- a guardrail has paused the test;
- the planned visitors or days aren't reached, or some data isn't verified. An administrator can override these with a reason, which is logged.

If the checks pass, you get a draft in which the winning version takes the place of the whole Condition Group.

**What to check:**

- The winner is where the group was, and looks right.
- **The other versions are gone from the draft.** So are variants for other audiences in the same group.
- **Nothing else is in the draft.** Changes you hadn't published yet are published with it.
- **Other pages.** If the same test is on several pages that you may edit, each gets a draft.

Then publish that draft. Don't take the group off the page by hand while the test runs: that ends the test, and it can't have a winner anymore.

A winner of the test isn't always the right choice for your site. [Reading results without being fooled](../learn/reading-results.md) explains what to look at first.

## Write a good request

The assistant does better when it doesn't have to guess. Say **which component**, **for whom**, and **what should differ**. For a test, add **what you want more of** and your numbers.

| Weak | Better | Why |
| :--- | :--- | :--- |
| "Personalize this page." | "Personalize the hero for returning visitors." | It names one component and one audience |
| "Make the hero better for newsletter readers." | "For newsletter visitors, change the hero headline to 'Thanks for reading our newsletter'." | You decide the text, so there's less to check |
| "Test some headlines." | "Set up an A/B test of the hero with one new headline, 'Plan your week in ten minutes'. We get 8,000 visitors a week, and 3% fill in the form." | The versions and the estimate rest on your facts |
| "Use a nicer picture for the summer campaign." | "For summer campaign visitors, use the photo of the coastline from the media library." | It searches the library by subject. It doesn't make images |
| "Do the hero, the cards and the footer for all our campaigns." | One request for each component | Long requests can stop halfway |

More tips:

- **Name things in every request.** The part that does personalization doesn't remember earlier messages. Write "the A/B test on the hero", not "that test".
- **Select the component first,** if the page has several that look alike. The name of the selected component shows above the box you type in.
- **Say what must stay:** "Keep the image and the button."
- **For facts, give the facts.** Without them, it writes a marker that starts with `[PLACEHOLDER]` where a quote, a name or a price should be.

## Check before you publish

Go through this list for every page that the assistant changed:

- [ ] **Search for `[PLACEHOLDER]`** and replace each one.
- [ ] **Read every variant.** Are the claims, prices and names true? Does it sound like you?
- [ ] **Read the rule of each variant.** Is it the right audience, and is the most specific one first?
- [ ] **Look at the Default.** Most new visitors see it.
- [ ] **Open the images and links** of each variant.
- [ ] **Nothing is hidden that must stay secret.** A rule isn't protection.
- [ ] **Look for changes you didn't ask for,** also below the part you were working on.
- [ ] **For a test:** the goal, the division of the traffic and the planned size are what you decided.

After publishing, look at the page [as a visitor would](../help/troubleshooting.md), in a private window. The editor always shows every version.

## What it can't do

- **Publish.** It has no tool for that.
- **Work without an open page,** except to answer questions about audiences, segments and flags.
- **Show how it's getting on.** A request can take half a minute or more, and the steps appear at the end.
- **Do very long tasks.** It stops after 16 steps. What is finished stays in the draft.
- **Use a picture you attach to a message** for personalization. Put it in the media library first.
- **Create a segment in Mautic.** Do that in Mautic. It can use only the segments that a site builder has [set up as audiences](../site-building/visitor-attributes-and-mautic.md#mautic).
- **Take over a multivariate winner.** It can say whether a combination is ready. You make the change yourself.
- **Know what is worth doing.** It doesn't know your customers or your goals.

## When it goes wrong

- **It did part of the work.** What it finished is in the draft. Ask for the rest in a new request.
- **It did the wrong thing.** Say what to correct, or change it yourself in the editor. To throw away the whole draft of the page, open the list of unpublished changes with the button at the top of the editor, such as **Review 2 changes**, and choose **Discard changes** in the menu of that page. That takes the permission to publish, and it also removes your own unpublished changes.
- **It says that you lack a permission.** See the table [above](#before-you-start).
- **It says only that it can't solve the task.** Something failed. Try a smaller request. If that fails too, ask a site builder to look in the site's log.
- **An image looks broken.** Reload the editor.

More is in [Troubleshooting](../help/troubleshooting.md#the-ai-assistant-doesnt-personalize).

## Set it up

This part is for site builders.

### Install

Apply the [Optimize AI recipe](../site-building/recipes-and-installation.md) after the Optimize recipe:

```bash
composer require 'drupal/optimize_ai:^1.0@beta'
drush recipe ../recipes/optimize_ai
```

It installs the modules, makes the Drupal Canvas Page Agent the main agent of Canvas AI, and lets content editors use the assistant, and Contexts in rules. It doesn't choose an AI provider. Do that yourself:

1. Install a provider module, such as [Anthropic](https://www.drupal.org/project/ai_provider_anthropic) or [OpenAI](https://www.drupal.org/project/ai_provider_openai), and store its API key with the Key module.
2. At `/admin/config/ai/settings`, choose it as the default for **Chat with Tools/Function Calling**.

Editors see the assistant because the recipe gives their role the permission **Use Drupal Canvas AI**. Consider what else it allows:

- Editors send prompts to your AI provider, which may cost money.
- They can save two forms that apply to the whole site: `/admin/config/ai/canvas-ai-settings` and `/admin/config/ai/canvas-ai-agent-selection`.

They can't change the AI provider or create code components. If only administrators should use the assistant, remove the permission from the role. If you applied the recipe before it gave this permission, apply it again, or give the permission yourself.

The model must support tool calling. A small model makes simpler pages and more mistakes.

The tools for multivariate tests and GrowthBook aren't included:

```bash
drush pm:install condition_analytics_mvt_tools
drush pm:install condition_analytics_growthbook_tools
```

### How it works

The page agent hands requests about personalization to a second agent, the **Personalization agent**. Both are at `/admin/config/ai/agents`. [ADR-010](../decisions/adr-010-canvas-agent-delegation.md) explains how they work together, and why.

- It works only if the main agent is the Drupal Canvas Page Agent. Canvas's other agent, `canvas_agent`, doesn't hand requests on.
- A proxy with a short time limit can stop a long request.

### Help it find the right images

The agent searches your media library by name, alt text and filename. At `/admin/config/content/ccc-tools/media-search` you can add fields, such as tags, and write guidance, such as "Prefer images tagged with the same product as the page."

### Give it your tone of voice

The recipe installs [AI Context](https://www.drupal.org/project/ai_context). Write your brand voice and notes about your audiences there, at `/admin/config/ai/context`. The agent is told to look for items that apply when you ask it to write new text.

### Prepare the audiences

Editors usually can't create Contexts, so [create the ones they need](../authoring/contexts.md) first. Give each a name that says who it is. Put campaign names on the allowlist before anyone asks for a campaign audience: the agent in Canvas can change the allowlist only if the [Mautic tools](../site-building/recipes-and-installation.md#optimize_mautic) are installed.
