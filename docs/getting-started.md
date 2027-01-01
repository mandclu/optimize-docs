---
title: Getting started
tags:
  - overview
  - site-building
  - optimize
---

# Getting started

This page takes you from a Drupal site to a first personalized page. Installing takes a few minutes, depending on Composer. The personalization itself takes about ten.

If words such as *variant* and *Default* are new to you, read [How personalization works in Drupal](learn/how-personalization-works.md) first.

At the end, visitors who follow a newsletter link see a different message from everyone else, and the reports count both.

!!! note "The Optimize recipes aren't on Drupal.org yet"
    The modules are released on Drupal.org. The `optimize*` recipes aren't yet, so `composer require drupal/optimize` works only once they are published. Until then, you can [install the modules without the recipe](#without-the-recipe).

## Before you start

You need:

- **Drupal 11.4 or later**, with **PHP 8.3 or later**. Drupal 11 is recommended. Drupal 12 can be installed but is untested: see [Compatibility](overview/compatibility.md#drupal-12).
- **[Composer](https://getcomposer.org) and [Drush](https://www.drush.org)** in the project.
- **An account that can administer the site.**
- **A site you can experiment on.** Try it on a local or test site first, and back up the database before you apply a recipe to a site you care about.

It works with Drupal CMS, and with the Standard and Minimal profiles of Drupal core.

The commands below start with `drush` and `composer`. With DDEV, put `ddev` in front of them.

## 1. Allow beta releases

Several of the modules are in beta, and Composer refuses beta releases by default. A project made with Drupal CMS already allows them. In any other project, run this in the project root:

```bash
composer config minimum-stability beta
composer config prefer-stable true
```

With `prefer-stable`, Composer still chooses a stable release where there is one.

## 2. Install and apply the recipe

In the project root, download the recipe and what it needs:

```bash
composer require drupal/optimize
```

Then apply it from the web root (`web` in most projects):

```bash
cd web
drush recipe ../recipes/optimize
drush cache:rebuild
```

The recipe asks no questions. It installs Canvas, the personalization components, Context, Visitor Attributes, Klaro for consent, and the analytics. It also creates four audiences to start from. [Recipes and installation](site-building/recipes-and-installation.md) lists everything it does. You can apply it again later without losing your changes.

## 3. Let visitors give consent

Nothing is stored about a visitor, and nothing is counted, until they agree. The recipe connects this to Klaro, whose default is to show no dialog at all.

- **On Drupal CMS,** the footer has a **My privacy settings** link that opens the dialog.
- **On other sites,** go to `/admin/config/user-interface/klaro`. Choose a dialog mode such as **Notice dialog**, or check **Show Toggle Button**.

Then open the site in a private window, and check that you can reach the dialog and that it lists **Visitor attributes**.

## 4. Personalize a page

1. Create a page in Canvas, or edit one you have.
2. Add a **Condition Group** where the message should go.
3. In its **Default** slot, put a heading or text for everyone, such as "Welcome".
4. In its **Variants** slot, put a **Conditional container**. In that container's **Content** slot, put the other message, such as "Welcome, newsletter reader".
5. Select the Conditional container. Under **Visibility rules**, add a rule group, and choose **Newsletter visitor** in the rule.
6. Publish the page.

In the editor you see both versions. Visitors see one.

## 5. See it work

Use a private window, so that you visit as an anonymous visitor.

1. Open the page. You see the default message.
2. Accept **Visitor attributes** in the consent dialog.
3. Open the page again with the campaign in the address: `/your-page?utm_source=newsletter`. You see the newsletter message.
4. Open the page without the campaign. You still see the newsletter message, because the visitor agreed to be remembered.

Without consent, step 3 works too, but only for that one page view. Step 4 then shows the default message again.

## 6. See it counted

What visitors see is added to the reports when cron runs:

```bash
drush cron
```

As an administrator, go to **Reports > Condition Analytics** (`/admin/reports/condition-analytics`). It shows how often each version was shown. Views by visitors who didn't agree aren't counted, unless you [choose to count them without a cookie](privacy/consent-and-gdpr.md#counting-without-consent).

## If something isn't as described

| What you see | Likely cause |
| :--- | :--- |
| Composer can't find a version of a module | Beta releases aren't allowed: see step 1. |
| Always the default message, also with the campaign in the address | You are testing in the Canvas editor or an old tab, or a CDN in front of the site removes `utm_*` parameters. |
| The message is forgotten on the next page | The visitor didn't accept **Visitor attributes**. |
| Nothing in the reports | Cron hasn't run, or the visitor didn't agree. |
| An error or warning at `/admin/reports/status` | Follow its text. It covers a missing consent mode, and no way to give consent. |

See also [Troubleshooting](help/troubleshooting.md).

## Without the recipe

The recipe saves you these steps. By hand, allow beta releases as in step 1, then:

```bash
composer require 'drupal/canvas_conditional_container:^1.0@beta' \
  'drupal/visitor_attributes:^1.0@beta' \
  'drupal/condition_analytics:^1.0@beta' \
  'drupal/context:^5.1@beta' drupal/klaro drupal/eca
drush pm:install canvas_conditional_container condition_analytics \
  context_ui charts_chartjs visitor_attributes_klaro visitor_attributes_eca
```

Then set up what the recipe would have:

1. At `/admin/config/system/visitor-attributes`, choose the consent mode **Ask a consent manager**, with Klaro as the consent manager. Under **UTM parameters**, add `newsletter` to the allowed values for `utm_source`.
2. At `/admin/people/permissions`, give anonymous and authenticated users the permission **Use Klaro! UI**, and your editors **Use Contexts in conditional containers**.
3. At `/admin/config/content/charts`, choose Chart.js as the default library.
4. At **Structure > Context**, create the Context **Newsletter visitor**, as described in [Contexts and conditions](authoring/contexts.md). Use the condition for the latest-touch UTM source, with the value `newsletter`.
5. To remember which versions a visitor saw, so conversions can be credited to them, run `drush config:set condition_analytics.settings seen_variant_mode drupal`. See [Choosing how conversions are attributed](experimentation/choosing-attribution.md).

Go on with step 3 above.

## Where to go next

- [Planning a personalization campaign](learn/planning-a-campaign.md): choose audiences and variants, with a checklist.
- [A/B testing basics](learn/ab-testing-basics.md): what a test can prove, and how many visitors it takes.
- [Personalize a Canvas page](authoring/canvas-personalization.md): all the options for rules and groups.
- [Contexts and conditions](authoring/contexts.md): create audiences of your own.
- [Condition Analytics and MVT](experimentation/analytics-and-mvt.md): run an A/B test.
- [Consent and GDPR](privacy/consent-and-gdpr.md): what is stored, and for how long.
- [Reverse proxies, Varnish and CDNs](edge-caching/reverse-proxies-and-cdns.md): read this before you put a cache in front of the site.
- [Use cases](use-cases/index.md): more ideas.
