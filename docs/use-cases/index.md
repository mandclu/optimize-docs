---
title: Use cases
tags:
  - use-cases
---

# Use cases

Seven things you can do with Optimize. Each has a demo recipe with a ready-made page, so you can see the result before you build your own. All but the last also have sample reports.

| Use case | What decides | Demo page |
| :--- | :--- | :--- |
| [Campaign landing page](#campaign-landing-page) | The link the visitor followed | `/demo-landing` |
| [Offer per country](#offer-per-country) | The visitor's country | `/demo-geo` |
| [Phones and returning visitors](#phones-and-returning-visitors) | The device, and earlier visits | `/demo-device` |
| [A/B test of a pricing page](#ab-test-of-a-pricing-page) | Chance | `/demo-pricing` |
| [Multivariate test](#multivariate-test) | Chance, in combinations | `/demo-mvt` |
| [Offer for known customers](#offer-for-known-customers) | A link you send them | `/demo-audience` |
| [Personalizing with an AI assistant](#personalizing-with-an-ai-assistant) | Whatever you ask for | `/demo-ai` |

To choose between them, read [Planning a personalization campaign](../learn/planning-a-campaign.md). Before the two kinds of tests, read [A/B testing basics](../learn/ab-testing-basics.md).

!!! note "Planned: a playbook for each"
    Step-by-step playbooks, with advice on content and on measuring the effect, are **Planned**. Until then, the links below lead to the pages with the steps.

## Campaign landing page

Someone who clicks an ad for the spring sale should land on a page about the spring sale. One landing page has a hero for each campaign, chosen by `utm_campaign` in the link, and a default for everyone else. Visitors who gave consent keep seeing it when they open the page again without the link. The reports show how often each hero was shown, and how many visitors then filled in the form. Build it with [a Context for the campaign](../authoring/contexts.md#visitors-from-a-campaign).

## Offer per country

Shipping, prices and rules differ per country, so visitors in Canada see one offer, visitors in the European Union another, and everyone else a general one. The country is looked up in a database on your own server, only after consent. Build it with [GeoIP](../site-building/geoip.md) and [a Context for the country](../authoring/contexts.md#visitors-in-a-country). It isn't exact, so don't use it for legal restrictions.

## Phones and returning visitors

A visitor on a phone gets a version made for a small screen, and someone who comes back gets something other than the introduction. Both Contexts come with the Optimize recipe, so this is the easiest one to start with. "Returning" means a visit more than 30 minutes after the first. See [Returning visitors](../authoring/contexts.md#returning-visitors) and [Phones](../authoring/contexts.md#phones).

## A/B test of a pricing page

Do more visitors sign up when they see monthly prices, or yearly ones? Half of them see each version, and always the same one. The report says which version converts better, and whether there were enough visitors to be sure. The demo has three experiments: one with a winner, one with too few visitors, and one where the traffic was divided wrongly. See [Run an A/B test](../experimentation/analytics-and-mvt.md#run-an-ab-test).

## Multivariate test

Two headlines and two calls to action make four combinations, and this finds the best one. It needs far more visitors than an A/B test: most sites do better with several A/B tests, one after the other. The demo also has a second test, with too little traffic, that shows the warnings. See [Multivariate and advanced testing](../learn/advanced-testing.md#multivariate-tests) for when to use one, and [how to build it](../experimentation/analytics-and-mvt.md#multivariate-tests).

## Offer for known customers

You send your best customers an email with a link that ends in `?tier=vip`. They see an offer for them, then and when they open the page again. With Mautic, its segments can decide instead of a link. Anyone can type the address, so use it for a nicer page, not for a discount that others mustn't have. See [Customers who follow a link you send](../authoring/contexts.md#customers-who-follow-a-link-you-send) and [Visitor Attributes and Mautic](../site-building/visitor-attributes-and-mautic.md).

## Personalizing with an AI assistant

An editor asks for "a different hero for visitors from the spring campaign", and an AI agent builds the variant as a draft. A person reviews and publishes it. The demo has a plain page to start from, and an account that can edit but not publish. You need an AI provider. See [Use the AI assistant in Canvas](../ai-mcp/canvas-assistant.md).

## Try the demos

On a demo site, never a live one, one recipe adds all seven:

```bash
drush recipe ../recipes/optimize_demo
```

Each also has a recipe of its own, such as `optimize_demo_campaigns`. The demos make Haven the default theme, which doesn't support Drupal 12 yet, and they need the Optimize Demo Helper module. More is in [Recipes and installation](../site-building/recipes-and-installation.md).

With demo mode on, the links at `/admin/config/development/optimize-demo` open each demo as another visitor, for example from another country. Turn it on in `settings.php`, then rebuild the caches:

```php
$settings['optimize_demo_mode'] = TRUE;
```
