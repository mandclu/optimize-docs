---
title: Troubleshooting
tags:
  - help
---

# Troubleshooting

Start with the **status report** at `/admin/reports/status`. The Optimize modules put most setup problems there, with the fix.

Then test the right way: in a **private window**, logged out, after answering the consent dialog. The Canvas editor always shows every variant, and an old tab may still have an earlier campaign or consent choice.

## Errors in the Canvas preview

**What you see:** while you edit a page in Canvas, the browser console shows a failed request (400) to `/visitor-attributes/capture`.

**Cause:** old versions tried to record a visit from inside the preview, which has no real address. Nothing on the live site was affected.

**Fix:** update Visitor Attributes to 1.0.0-beta3 or later. It doesn't record visits inside a frame.

This also means that a Drupal page shown in an `iframe` on another page never records a campaign.

!!! note "An image is broken in the preview, right after an AI agent added it"
    Drupal is still making the resized image. Reload the editor. The published page isn't affected.

## Visitors always see the Default

Check these in order:

1. **Is the page published?** Rules and variants are part of the Canvas draft until then.
2. **Did the visitor consent?** Without it, Drupal uses only what comes with the request itself, and only for that page: the campaign in this page's address, the referrer and the device. A campaign from an earlier page, the country, audiences and **Returning visitor** are unknown.
3. **Is there a consent mode?** At `/admin/config/system/visitor-attributes`, **Not configured** means that nothing is ever recorded.
4. **Can visitors open the consent dialog?** With Klaro, anonymous users need the permission **Use Klaro! UI**. In Klaro's *Silent* mode nobody is asked, so nobody can agree.
5. **Is the value on the allowlist?** A campaign name that isn't on it is recorded as `other`.
6. **Did the campaign arrive?** Some CDNs remove `utm_*` parameters. Look at the address that reaches your web server, in its access log.
7. **Is the Context enabled?** If not, the container's badge in the editor says "Hidden on the live site until fixed".
8. **Does another variant match first?** The group stops at the first match, from the top.

**Returning visitor** becomes true only on a visit more than 30 minutes after the first. The latest campaign changes only on a visit from **outside the site**.

## Pages aren't cached

**What you see:** the response header `X-Drupal-Cache` is never `HIT`, or `Cache-Control` says `no-cache` or `private`.

This is right for a page that depends on the visitor. If Internal Page Cache stored it, the next visitor would get somebody else's version, or trackers they didn't agree to. The rules are:

| The page | Internal Page Cache | Dynamic Page Cache |
| :--- | :--- | :--- |
| Doesn't use visitor data | Stores it | Stores it |
| Has a rule on a visitor attribute, evaluated by Drupal | Skips it | One copy per value |
| Differs by consent, for example because of an analytics tracker, while a consent manager is used | Skips it | One copy per consent state |
| Sets or deletes a cookie of the visitor | Skips it, this once | Not affected |

So look at `X-Drupal-Dynamic-Cache` instead. `HIT` there means that Drupal reused most of its work.

**If every page is affected, find what is on every page:**

- a Condition Group or block with a visitor rule in the header, footer or a page template. Move it, or [evaluate it in the browser](../edge-caching/portable-conditions.md);
- Context 5.0, where one enabled Context with a visitor condition affects the whole site. Update to Context 5.1. See [Contexts and the page cache](../authoring/contexts.md#contexts-and-the-page-cache);
- an analytics adapter that adds its tracker everywhere. Turn off its tracker if you don't need experiments per visitor there.

## Nothing is cached at the edge

**What you see:** the Cloudflare Worker is deployed and works, but every request reaches Drupal.

1. At `/admin/config/development/performance`, set **Browser and proxy cache maximum age** to anything but *no caching*. With no caching, Drupal tells the Worker not to store pages. The status report shows this as **Portable Conditions: edge caching**.
2. Check the shared secret. If the status report says **Not set**, or the Worker has another value, Drupal ignores what the Worker decided and evaluates the rules itself. Those pages can't be shared.
3. Open the rule in Canvas. A container with a **Server-only** badge is always evaluated by Drupal.
4. Test logged out. Pages for logged-in users, and responses that set a cookie, are never stored.

See [Portable Conditions](../edge-caching/portable-conditions.md) and [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md).

## A rule never matches in the browser

This is about containers with **Evaluate on: Browser**.

- **Location rules never match.** The browser doesn't know the visitor's country, so visitors see Default. The editor warns about this under the rule. Use **Server** or **Edge** for them.
- **Campaign, landing section and returning visitor rules need the readable cookie.** At `/admin/config/system/visitor-attributes`, under **Browser-readable cookie**, turn on **Mirror allowlisted attributes to a browser-readable cookie**, and allow the attribute. The status report says **Readable cookie disabled** if a rule needs it.
- **Latest campaign, site parameters, audiences, roles and A/B tests are server-only.** Drupal evaluates the container, whatever you choose.
- **Outside a Condition Group** the setting has no effect: Drupal evaluates the container.

Visitors without JavaScript see Default.

## Reports are empty or too low

1. **Run cron.** Counts wait in a queue until then.
2. **Consent.** Views without it aren't counted, unless **Unconsented visitor telemetry policy** at `/admin/config/services/condition-analytics` says so.
3. **Views from a cache aren't seen by Drupal.** For groups that are evaluated in the browser, turn on **Enable optional sendBeacon fallback for cached hits**. Nothing counts the other views from a cache: not those from Drupal's own Dynamic Page Cache, a CDN or the Cloudflare Worker. A/B test results count visitors, not views.
4. **Known bots aren't in experiments.**
5. **Conversions are only recorded for variants the visitor saw** before converting, with consent. See [Choosing how conversions are attributed](../experimentation/choosing-attribution.md).
6. **The UTM Campaign column is always empty.** That is a known problem.

### Drupal is in a subdirectory

**What you see:** on a site such as `https://example.com/drupal/`, the browser's network panel shows a 404 for `/condition-analytics/beacon` or `/condition-analytics/seen`. Views of groups that the browser evaluates are missing, and so are conversions after variants that a script chose or that came late in the page.

**Cause:** up to 1.0.0-beta4, Condition Analytics sent these requests to the root of the domain.

**Fix:** update Condition Analytics to 1.0.0-beta5 or later. What was missed can't be recovered.

If you use the separate PHP and Redis endpoint, enter its complete path in **Beacon ingestion endpoint**. Drupal adds the subdirectory only to its own endpoint.

## An analytics tool receives nothing

See [Nothing arrives?](../experimentation/external-adapters.md#nothing-arrives) on the adapters page.

## The AI assistant doesn't personalize

- **There is no AI panel in Canvas.** Your role needs the permission **Use Drupal Canvas AI**, which the Optimize AI recipe gives to the Content editor role. If you applied an earlier version of the recipe, apply it again, or give the permission yourself. The Canvas AI module (`canvas_ai`) must be installed.
- **It says that it can't, or builds a new component instead.** At `/admin/config/ai/agents`, check that the Personalization agent exists. The main agent of Canvas AI must be the Drupal Canvas Page Agent.
- **It says that it lacks a tool.** Your account doesn't have the permission. The [tool reference](../ai-mcp/tool-reference.md) says which one.
- **It stops halfway.** A proxy may have ended a long request. Look at the draft: what was finished is there. Ask for less at once.
- **It says only that it can't solve the task.** An error stopped it, and Canvas shows no details. Look at **Reports > Recent log messages**, and check that the AI provider works at `/admin/config/ai/settings`.
- **It doesn't know what "that test" is.** The personalization agent doesn't see earlier messages. Name the component in each request.
- **It built an A/B test with an estimate that makes no sense.** Give it your weekly visitors, conversion rate and the improvement you want to detect. See [Set up an A/B test](../ai-mcp/canvas-assistant.md#set-up-an-ab-test).
- **An MCP client doesn't list a tool.** Restart the server, and check the permissions of the account it runs as.

## Still stuck?

Search the issue queue of the module, then open an issue: see [Releases and contributing](releases-and-contributing.md#report-a-problem).
