---
title: Portable Conditions and Cloudflare Workers
tags:
  - edge-caching
  - portable_conditions
  - cloudflare
---

# Portable Conditions and Cloudflare Workers

**Status:** Available. The Cloudflare Worker is tested in Node.js and on a local machine with Wrangler, not yet in a Cloudflare account, so test your own deployment before you rely on it.

When Drupal chooses content for a visitor, the page can't be stored in a cache that everyone shares. Portable Conditions (`portable_conditions`) moves that choice to a place after the cache or in front of it: the visitor's **browser**, or a **Cloudflare Worker**. It translates the rules of your Contexts into a format that both can evaluate.

You don't need it for personalization itself. Consider it when a busy page loses too much by not being cached.

## Choose where rules are evaluated

An editor sets this for each Conditional container, with **Evaluate on**:

| | Server (default) | Browser (cached HTML) | Edge (Cloudflare Worker) |
| :--- | :--- | :--- | :--- |
| Works with | Every rule | [Portable rules](#which-rules-are-portable), in a Condition Group | Portable rules |
| Page stored for everyone | No | Yes, one copy | Yes, one copy for each outcome |
| Versions in the page source | Only the chosen one | All of them | Only the chosen one |
| If a fact is missing | | The Default shows | Drupal decides |
| Country | Yes | No | Only [without a consent manager](#country-and-device) |
| Setup | None | The readable cookie | A Worker, a secret and published rules |
| Counted in the reports | Yes | With the [beacon](beacon-architecture.md) | [Only when Drupal builds the page](#counting-at-the-edge) |

A container with one rule that isn't portable is evaluated by Drupal, whatever you choose. The page is then as cacheable as with **Server**.

!!! warning "Not for access control"
    In the browser, visitors can read every version and every rule. At the edge and on the server, they can still fake most of what the rules read.

## Install

With the [`optimize_edge` recipe](../site-building/recipes-and-installation.md#optimize_edge), which also turns on the beacon, or:

```bash
composer require drupal/portable_conditions
drush pm:install portable_conditions
```

If the Context module is installed, it must be 5.1.0-beta1 or later. Settings are at `/admin/config/services/portable-conditions`.

## Which rules are portable

In the Canvas sidebar, a rule has the badge **Edge-ready** or **Server-only**. These conditions are portable:

| Condition | Fact in the rule |
| :--- | :--- |
| Visitor: First-touch UTM campaign, source or medium | `visitor.campaign`, `visitor.source`, `visitor.medium` |
| Visitor: Landing section | `visitor.landing_section` |
| Visitor: Returning visitor | `visitor.is_returning` |
| Visitor: Country, Continent | `geo.country`, `geo.continent` |
| Visitor: Device type | `device.type` |
| Request Param, from [Condition Query](https://www.drupal.org/project/condition_query) | `request.params.<name>` |

For the visitor conditions, only **Is one of the selected values** is portable, and the values **Other** and **Unknown** aren't.

Everything else is server-only. That includes **latest-touch** campaigns, audiences, EU visitor, site parameters, roles, paths, tokens and A/B tests.

!!! note "Two of the starter Contexts are server-only"
    **Paid social visitor** and **Newsletter visitor** from the `optimize` recipe use the latest touch. For the edge or the browser, make a Context on the first touch, or on the request parameter `utm_source`.

A developer can make other conditions portable with a translator plugin. The [fact catalog](https://git.drupalcode.org/project/portable_conditions/-/blob/1.0.x/FACT_CATALOG.md) lists all facts, where each is available, and the exact rules for comparing them. Two limits to know: cookies and request headers aren't available in the browser, and no runtime supplies audiences, the region within a country, or the operating system.

### Country and device

The country, continent and device type don't come from the visitor's cookie. The browser and the Worker therefore can't tell whether *this* visitor agreed, and use them only where Drupal would without consent:

| Consent mode | Device type | Country and continent |
| :--- | :--- | :--- |
| **Ask a consent manager** (Klaro) | Used | Missing. At the edge, Drupal decides. |
| **No consent required** | Used | Used at the edge, from Cloudflare. Missing in the browser. |

So with Klaro, country rules gain nothing from the edge.

## What a compiled rule looks like

A rule becomes [JsonLogic](https://jsonlogic.com), with a version number and the list of facts it needs:

```json
{
  "version": 1,
  "classification": "portable",
  "required_facts": ["geo.country", "visitor.campaign"],
  "expression": {
    "and": [
      { "===": [{ "var": "geo.country" }, "US"] },
      { "===": [{ "var": "visitor.campaign" }, "spring_sale"] }
    ]
  }
}
```

The classification is one of:

| Classification | Meaning |
| :--- | :--- |
| `portable` | It depends only on facts the browser or the Worker can have. |
| `server-only` | Only Drupal can evaluate it. |
| `constant` | It is always true or always false. |

When Drupal builds a page, it already knows the path, the content type, the language and the like. It works those conditions out and leaves only the visitor's part in the rule. The rules published for the Worker don't have that step, so there such conditions are server-only.

**A missing fact isn't guessed.** A rule can be true, false or missing. "Country is not Germany" is missing if the country is unknown, not true. A missing part matters only if it could change the result.

To compare the compiled rules with Drupal's own answer, check **Enable shadow comparison logging** in the settings. Differences go to the log. Use it while testing.

## Browser mode

The page contains every variant of the Condition Group, hidden, and a script shows one. The page is the same for everyone, so any cache can store it.

1. Turn on the readable cookie: at `/admin/config/system/visitor-attributes`, open **Browser-readable cookie (Portable Conditions)**, check **Mirror allowlisted attributes to a browser-readable cookie**, and select the attributes your rules use. Rules on the request parameters don't need it.
2. In Canvas, set **Evaluate on** to **Browser (cached HTML)** for the containers in the group.
3. To count what is shown, turn on the [beacon](beacon-architecture.md). Drupal can't see what the browser chose.

The visitor sees the **Default** when nothing matches, when a fact is missing, when JavaScript is off, and when the script hasn't finished after 3 seconds.

Don't use this mode for large variants, because every visitor downloads all of them.

## Edge mode

A Cloudflare Worker sits in front of the site, on the site's own address:

```mermaid
sequenceDiagram
  participant V as Visitor
  participant W as Cloudflare Worker
  participant D as Drupal
  V->>W: Request
  W->>W: Remove outcome and secret headers<br>Evaluate the published rules
  alt Page stored for these outcomes
    W-->>V: Stored page
  else
    W->>D: Request with the outcomes and the secret
    D->>D: Check the secret, build the page<br>with those outcomes
    D-->>W: Page, with CDN-Cache-Control
    W->>W: Store it for these outcomes
    W-->>V: Page, marked private
  end
```

Things that follow from this design:

- **Pages are stored by outcome,** not by visitor. A page that uses one rule has at most three copies: true, false and missing.
- **Drupal has the last word on caching.** The Worker stores a page only if Drupal sent `CDN-Cache-Control` with a time. Drupal does that only for a trusted request, for a page that everyone with the same outcomes may see, and without cookies.
- **Logged-in visitors always reach Drupal,** and so do requests with an `Authorization` header.
- **Browsers don't store the page.** They get `Cache-Control: private`.
- **It works for a container on its own too,** not only in a Condition Group. Browser mode doesn't.
- **Each Cloudflare data center has its own copies.** The Worker uses Cloudflare's [Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/), which doesn't share them.

### Set up edge mode

You need a Cloudflare account with Workers, the site's domain on Cloudflare, and Cloudflare's tool [Wrangler](https://developers.cloudflare.com/workers/wrangler/).

!!! note "Not tested in a Cloudflare account"
    The settings in Drupal and the names below were checked in the code, and the commands in Cloudflare's documentation. The Worker was started on a local machine with Wrangler and served a personalized page from its cache, but it wasn't deployed. Try it on a test domain.

    The Worker in releases 1.0.0-beta2 and 1.0.0-beta3 of the module doesn't start: Cloudflare's runtime refuses it with the error `Incorrect type for map entry 'OUTCOME_KEYS_HEADER'`. Update the module, and copy the module's directory again, as in step 4.

1. **Give pages a cache lifetime.** At `/admin/config/development/performance`, set **Browser and proxy cache maximum age**. On a new site it is 0, and then **nothing is stored at the edge**.

2. **Choose a long random secret,** and put it in `settings.php`. It proves to Drupal that a request comes from your Worker. Don't put it in configuration.

    ```php
    $settings['portable_conditions_edge_secret'] = getenv('EDGE_SHARED_SECRET');
    ```

3. **Turn on the readable cookie,** as for [browser mode](#browser-mode), if your rules use campaigns, landing sections or returning visitors.

4. **Add a route to the Worker.** The Worker is in the `edge/cloudflare` directory of the module. Copy the module's directory out of `web/modules` first, so that an update doesn't overwrite your changes. Then add to `wrangler.toml`, above the `[vars]` line:

    ```toml
    routes = [
      { pattern = "www.example.com/*", zone_name = "example.com" }
    ]
    ```

    If you renamed the readable cookie, change `READABLE_COOKIE_NAME` there too.

5. **Deploy it, and give it the secret:**

    ```bash
    wrangler deploy
    wrangler secret put EDGE_SHARED_SECRET
    ```

    A Worker without rules still works: Drupal decides everything.

6. **Publish the rules.** Drupal writes them to a file, and the Worker reads them from its variable `RULES_BUNDLE_JSON`:

    ```bash
    drush pc:publish --output=/tmp/rules.json
    jq -c . /tmp/rules.json | wrangler secret put RULES_BUNDLE_JSON
    ```

    `jq -c` removes the spaces, because Cloudflare allows [at most 5 KB for a variable](https://developers.cloudflare.com/workers/platform/limits/). With many Contexts, the rules may not fit.

7. **Turn on edge mode** at `/admin/config/services/portable-conditions`, with **Enable edge outcome consumption**. The form refuses while there is no secret.

8. **Let the Worker remember which variants it showed,** so that conversions are credited to them. See [Choosing how conversions are attributed](../experimentation/choosing-attribution.md).

    ```bash
    drush config:set condition_analytics.settings seen_variant_mode edge
    ```

9. **Set Evaluate on** to **Edge (Cloudflare Worker)** for your containers, and check the status report.

!!! warning "Publish again after every change"
    The Worker keeps its own copy of the rules. Repeat step 6 when you add or change a Context, or change the consent mode. Make it part of your deployment.

### Keep other caches out of the way

Don't add a Cloudflare Cache Rule that makes these pages **Eligible for cache**. The Worker's requests to your site [also pass through Cloudflare's normal cache](https://developers.cloudflare.com/workers/reference/how-the-cache-works/), and that cache doesn't know about outcomes. It could give a page made for one outcome to a visitor with another. By default Cloudflare doesn't cache HTML there, which is what you want.

For the same reason, don't put Varnish or another shared cache between the Worker and Drupal, unless it stores nothing that carries `X-Optimize-Outcome`.

Drupal's page cache is safe: Drupal leaves these requests out of it where needed.

### Counting at the edge

Drupal counts a variant when it builds the page. When the Worker answers from its cache, Drupal isn't involved, and **the reports don't include that view**. The beacon doesn't help: it reports only groups that the browser evaluated.

So with edge mode, read the counts of these containers as the number of pages built, not the number of views. Don't measure an experiment this way. A/B tests aren't affected, because they are always evaluated by Drupal.

### Trusted addresses

**Trusted CIDRs** in the settings is an extra check on the address a request comes from. It never replaces the secret. If Drupal is set up for a reverse proxy, it sees the visitor's address and not Cloudflare's, so a list of Cloudflare's addresses would refuse every request. Leave it empty in that case, and restrict access to the web server in your firewall.

### Change the secret

Drupal and the Worker both accept a previous secret, so you can change it without an outage. The [README](https://git.drupalcode.org/project/portable_conditions/-/blob/1.0.x/README.md) has the steps in the right order.

## Check that it works

| Check | How |
| :--- | :--- |
| Drupal trusts the Worker | The answer from Drupal to the Worker has the header `CDN-Cache-Control`. Without it, check the secret, edge mode, and the maximum age. |
| A rule is evaluated at the edge | Its badge is **Edge-ready**, its container says **Edge**, and it is in the published file. |
| Visitors can't choose an outcome | Send a request with your own `X-Optimize-Outcome` header. It has no effect. |

The status report warns if there is no secret, if the maximum age is 0, if browser rules need the readable cookie and it is off, or if the PHP library `jwadhams/json-logic-php` is missing.

## Related pages

- [Reverse proxies, Varnish and CDNs](reverse-proxies-and-cdns.md)
- [Analytics beacon](beacon-architecture.md)
- [ADR-002: JsonLogic over CEL](../decisions/adr-002-jsonlogic-over-cel.md)
