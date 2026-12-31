---
title: Contexts and conditions
tags:
  - authoring
  - context
  - visitor_attributes
---

# Contexts and conditions

**Status:** Available

A **Context** is a named set of conditions, such as "Spring campaign visitors" or "Editors". It comes from the [Context](https://www.drupal.org/project/context) module. Site builders create Contexts once; editors then choose them by name in the rules of a Conditional container.

You need the permission **Administer contexts** to create one. To choose one in Canvas, an editor needs only **Use Contexts in conditional containers**.

To decide which audiences are worth having, start with [Planning a personalization campaign](../learn/planning-a-campaign.md).

!!! tip "Do this with AI"
    Anyone who may use Contexts can ask the [assistant in Canvas](../ai-mcp/canvas-assistant.md) which ones exist. With **Administer contexts**, you can also ask it to create one. A Context isn't a draft: it is saved at once, so check its conditions here.

## Turn on the interface

The forms are in a separate module, Context UI, which the Optimize recipe doesn't install:

```bash
drush pm:install context_ui
```

Contexts are then at **Structure > Context** (`/admin/structure/context`).

## Create a Context

1. At **Structure > Context**, add a context. Give it a label that an editor will understand, and save.
2. Click **Add condition** and choose one. Fill in its settings.
3. Add more conditions if you need them. By default, one condition that is met is enough. Check **Require all conditions** if all of them must be met.
4. Leave **Reactions** empty. A Conditional container is what uses the Context.
5. Save. Changes to conditions apply only once the context is saved.

!!! warning "A Context without conditions is active for everyone"
    Add at least one condition before an editor uses it.

Every condition has the option **Negate the condition**. It's usually clearer to leave that off, and let the editor choose `not` in the rule: one Context, "Returning visitor", then serves both cases.

### Many small Contexts, or a few big ones?

Prefer one Context per fact about the visitor: "Mobile visitor", "Visitor in Canada". An editor can combine them in the rules with **AND** and **OR**. Combine conditions in one Context only when the combination has a name of its own that several pages use.

## Conditions to choose from

| Condition | Reads | Provided by |
| :--- | :--- | :--- |
| **Visitor: …** | What is known about the visitor: campaign, referrer, device, country, and so on | [Visitor Attributes](../site-building/visitor-attributes-and-mautic.md) |
| **Request Param** | The query string of this page's address | [Condition Query](https://www.drupal.org/project/condition_query) |
| **User Role** | The roles of the current user | Drupal core |
| **Request Path** | The path of the page | Drupal core |
| **Token Matcher** | Any token, such as a field of the page | [Token Conditions](../site-building/token-conditions.md) |
| **Request domain** | The domain name | Context |

### Visitor conditions

Each visitor attribute has a condition of its own, with these operators:

- **Is one of the selected values.** You choose from the values allowed in the Visitor Attributes settings. With none selected, the condition always passes.
- **Is not set.** Negate it for "is set".
- **Matches a pattern**, such as `spring_*`. Server evaluation only.

Two more values are always there. **Other** means that something was recorded, but it isn't on the allowed list. **Unknown** means that the visitor hasn't given consent, and that this page's own request doesn't give the value either.

!!! important "Allow the value first"
    Visitor Attributes stores only values you allow. A campaign called `spring` must be on the list for `utm_campaign` at **Configuration > System > Visitor attributes** (`/admin/config/system/visitor-attributes`), or it is stored as `other` and your condition never matches. The status report lists conditions that can never match.

## Worked examples

### Visitors from a campaign

For links such as `https://example.com/offer?utm_campaign=spring`.

1. At `/admin/config/system/visitor-attributes`, under **UTM parameters**, add `spring` to the allowed values for `utm_campaign`.
2. Create the Context **Spring campaign visitors**.
3. Add the condition **Visitor: Latest-touch UTM campaign**, choose **Is one of the selected values**, and select `spring`.

*Latest touch* is the campaign that most recently brought the visitor; *first touch* is the one that brought them the first time, and never changes. Use latest touch to match the link someone just clicked. Use first touch if the containers should run at the edge or in the browser, where latest touch isn't available.

Test it by typing the address in a private window. A link from a page of your own site doesn't count as an arrival.

### Visitors from paid social ads, or a newsletter

The Optimize recipe adds these two as **Paid social visitor** and **Newsletter visitor**. They use the conditions **Visitor: Latest-touch UTM medium** with `paid_social`, and **Visitor: Latest-touch UTM source** with `newsletter`. Change the values to match your own links, in the Visitor Attributes settings first and then in the Context.

### Returning visitors

Add the condition **Visitor: Returning visitor** and select `yes`. It is `yes` when the visitor was first seen more than 30 minutes ago. It needs consent: without it, the value is **Unknown**.

### Phones

Add **Visitor: Device type** and select `mobile`, or `mobile` and `tablet`. iPads with a recent Safari report themselves as desktop computers. If only the layout should differ, use CSS instead: it costs no caching.

### Visitors in a country

1. Choose a country provider in the Visitor Attributes settings, under **Country**. See [GeoIP](../site-building/geoip.md).
2. Add **Visitor: Country** and select, for example, `CA`. For the European Union, use **Visitor: EU visitor** and `yes`.

The country is looked up only for visitors who gave consent. For the others the value is **Unknown**, so keep a sensible Default.

### Customers who follow a link you send

To recognize `?tier=vip` in an email, and remember it on later pages:

1. At `/admin/config/system/visitor-attributes/parameters`, add a site parameter. Read it from **Query string parameter**, with the name `tier` and the allowed value `vip`.
2. Create a Context with the condition for that parameter, and select `vip`.

Anyone can type that address. Never use it for a price or a page that others must not see.

### One page view with a query parameter

When nothing has to be remembered, Condition Query is simpler. It reads only the address of the page being shown, and needs no consent, because nothing is stored.

```bash
composer require drupal/condition_query:^1.5
drush pm:install condition_query
```

Add the condition **Request Param**, and enter one `name=value` per line:

```text
segment=enterprise
segment=midmarket
```

The condition passes when any line matches. Things to know:

- **Use lowercase names and values in your links.** The condition converts its own settings to lowercase, but not the visitor's address, so `?segment=Enterprise` never matches.
- **An empty setting always passes.**
- **For a parameter that takes several values,** write `topic[]=drupal`.
- Condition Query doesn't declare support for Drupal 12.

### Logged-in users with a role

Add **User Role** and select the roles. This works for logged-in users with Dynamic Page Cache. It decides what to show, not what someone may see: use Drupal's permissions for that.

### Everyone except one audience

Create the Context for the audience itself, and choose `not` in the container's rule. Check what happens without consent: a visitor whose campaign is **Unknown** is also "not a spring campaign visitor".

## Contexts and the page cache

A Context that reads something about the visitor makes the pages that use it vary, and Drupal's Internal Page Cache can't store those.

- **With Context 5.1 or later,** a Context without reactions costs only the pages that use it.
- **With Context 5.0,** every enabled Context is evaluated on every page. One Context with a visitor condition keeps the whole site out of Internal Page Cache. Update Context, or disable the Contexts you don't use.

See [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md) and [Portable Conditions](../edge-caching/portable-conditions.md) for keeping personalized pages in a cache.
