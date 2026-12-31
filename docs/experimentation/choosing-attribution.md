---
title: Choosing how conversions are attributed
tags:
  - experimentation
  - condition_analytics
  - consent
---

# Choosing how conversions are attributed

**Status:** Available

A conversion is a form submission, a registration or a placed order. It counts for the variants the visitor saw before it, so Drupal has to remember what each visitor saw. This page explains the four ways it can do that, and which one to choose.

## The short answer

1. **Drupal answers the requests**, directly or through a CDN that passes `/condition-analytics/seen` on: use `drupal`. This is right for most sites.
2. **You run the Optimize Cloudflare Worker**: use `edge`.
3. **You never stream or use browser evaluation**, or don't measure conversions: `server` is enough.
4. **No request can reach Drupal or the Worker**: use `browser_cookie`, and accept that its results are unverified.

There is no form field for this. Set it with Drush:

```bash
drush config:set condition_analytics.settings seen_variant_mode drupal
```

What you get without choosing:

- **The Optimize recipe** sets `drupal`. If Condition Analytics was installed already, it keeps the value you have.
- **The Optimize Edge recipe** doesn't change it. Once the Worker runs and edge mode is on, set `edge` yourself:

    ```bash
    drush config:set condition_analytics.settings seen_variant_mode edge
    ```

- **Without a recipe**, a new installation of Condition Analytics uses `server`.

**Reports > Status report** shows the current choice under "Condition Analytics: seen-variant recording".

## Why there is a choice

When Drupal decides a Condition Group while it builds the page, it knows which variant it showed. It records that in the visitor's signed cookie, with the response.

Some variants are shown after the response has started, when a cookie can no longer be sent:

- groups that the visitor's browser decides;
- groups that BigPipe streams;
- groups that the Cloudflare Worker decides at the edge.

For these, Drupal puts a small signed marker next to each variant. A script collects the markers on the page and reports them, in the way you choose here. For developers: the marker is an empty `<template>` element with the attributes `data-condition-group` and `data-condition-variant`. A group that the browser decides has `data-pc-group` on the element around it and `data-pc-variant` on the element around each variant instead. Versions of an A/B test also have `data-ca-experiment` and `data-ca-arm`.

## The four modes

| Setting | How variants are recorded | Can be trusted | Cost |
| :--- | :--- | :--- | :--- |
| `drupal` | The script posts new markers to Drupal at `/condition-analytics/seen`. Drupal checks them and updates the signed cookie. | Yes | One small request per new variant per visitor. None if [browser beacons](../edge-caching/beacon-architecture.md) are on |
| `edge` | The script posts them to the Worker, which checks them and keeps a signed cookie of its own, `ca_seen_edge`. | Yes | No request to Drupal |
| `browser_cookie` | The script writes an unsigned cookie, `ca_seen`. Drupal checks what it can when the visitor converts. | No | None |
| `server` | Only what Drupal decided before the response started is recorded. | Yes | None, but conversions after streamed or browser-decided variants are lost |

The status report calls them mode 1 to 4, in this order.

`edge` needs the shared secret of [Portable Conditions](../edge-caching/portable-conditions.md) in both Drupal and the Worker. The status report warns if Drupal has none.

### What "unverified" means

A visitor can edit the `ca_seen` cookie. Drupal recalculates which version of an A/B test the visitor should have seen, and drops a claim that doesn't match. It can't check claims about personalized variants. The `ca_ab` cookie, which the calculation uses, isn't signed either, so a determined visitor can choose their version.

Conversions counted this way are marked as unverified in the results. A winner that depends on them is never drafted automatically: an administrator must confirm it with a reason.

In the `drupal` and `edge` modes the marker is signed. The signature proves that the site showed this variant, not that this visitor saw it. For A/B tests, Drupal also checks that the visitor belongs to that version.

## All modes need Visitor Attributes ECA

The submodule `visitor_attributes_eca` is what notices a conversion. Without it none are counted, whatever the mode, and the status report warns. See [Conversions with ECA](eca-conversions.md).

## Consent

Nothing is recorded before the visitor has given consent, in any mode. If the consent manager hasn't loaded yet, the script waits.

When a visitor withdraws consent, recording stops at once, also on a page they return to with the Back button, and the cookies that hold what they saw are deleted: the Visitor Attributes cookie, `ca_ab`, `ca_seen`, `ca_seen_edge`, `ca_mvt`, and those of the installed adapters.

## Streaming and experiments

A second setting, also without a form field, decides whether groups with an experiment may be streamed:

```bash
drush config:set condition_analytics.settings experiment_streaming before_headers
```

| Value | Meaning |
| :--- | :--- |
| `stream` (default) | They stream, except the first time a visitor meets an experiment. That time the group is built before the response starts, so the cookie can be sent. |
| `before_headers` | They never stream. Choose this if you use `server` and stream pages, and want conversions for your experiments. |

The version a visitor sees doesn't depend on either setting. It is calculated from the random ID in their `ca_ab` cookie, so a streamed page shows the same one.

## External analytics tools

This setting is about the results in Drupal. An [adapter](external-adapters.md) reports what the visitor saw from the browser, in its own way.
