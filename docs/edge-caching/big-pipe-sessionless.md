---
title: BigPipe Sessionless (optional)
tags:
  - edge-caching
  - big_pipe_sessionless
---

# BigPipe Sessionless (optional)

**Status:** Experimental. [BigPipe Sessionless](https://www.drupal.org/project/big_pipe_sessionless) has **no release for Drupal 11**: its latest, 2.2.0, supports Drupal 9 and 10. A fix is in [issue 3428235](https://www.drupal.org/project/big_pipe_sessionless/issues/3428235).

Optimize doesn't need this module, and no recipe installs it. Most sites should skip it.

## What it does

With Drupal's own BigPipe, a visitor with a session gets the page at once, and its slow, personal parts a moment later, in the same response. BigPipe Sessionless does that for anonymous visitors too.

With Visitor Attributes, the main part of a page can then come from the cache and appear quickly, while a block that depends on the visitor follows.

It changes only how fast the page appears to arrive. A page with visitor attributes is still built by Drupal for each visit. To store it at a CDN, use [Portable Conditions](portable-conditions.md).

## What can be streamed

Only elements that Drupal builds separately, through a *lazy builder*, such as blocks whose content uses an attribute. These can't:

- **Blocks shown or hidden by a visitor condition.** Drupal decides that before it builds the page.
- **Conditional containers,** with released versions of Canvas. That needs a change to Canvas that isn't released.

If your personalization is made of conditional containers, you gain nothing today.

## If you want to try it

1. On a test site, install the version from the issue above. You maintain that patch yourself.
2. Enable Drupal's **BigPipe** and **Internal Page Cache** modules, which it needs.
3. At `/admin/config/system/visitor-attributes`, under **Placeholders**, check **Render lazy-built elements that use a visitor attribute as placeholders**. It is off by default.
4. Keep the setting `seen_variant_mode` of Condition Analytics at `drupal`, or `edge`. In streamed parts it is too late for Drupal to set a cookie. With `server`, the variants seen there aren't recorded, and with `browser_cookie` they are unverified.
5. Make sure no proxy holds the response back until it is complete. BigPipe sends the header `X-Accel-Buffering: no`, which Nginx follows. Other proxies may need a setting.

What to know:

- **Visitors don't get each other's content.** Pages that use a visitor attribute aren't stored in Internal Page Cache, with or without this module.
- **The country is looked up first.** On the first page that uses it, that lookup happens before anything is sent.
- **An experiment in a streamed part** still shows the same version each time. If you prefer that such parts aren't streamed, set `experiment_streaming` in `condition_analytics.settings` to `before_headers`. The default is `stream`.

This combination was tried by hand with the fix from the issue. It isn't part of the automated tests.
