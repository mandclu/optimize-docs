---
title: Visitor Attributes and Mautic
tags:
  - site-building
  - visitor_attributes
  - mautic
---

# Visitor Attributes and Mautic

**Status:** Available

Visitor Attributes (`visitor_attributes`) remembers a small set of facts about a visitor, such as the campaign that brought them, with their consent. Rules, tokens and ECA models use them. Visitor Attributes Mautic (`visitor_attributes_mautic`) adds audiences from [Mautic](https://mautic.org), based on what visitors did there.

!!! warning "Not for access control"
    Anyone can add `?utm_campaign=vip` to a link, or copy a Mautic cookie. Use attributes and audiences to choose content, never to protect it.

For how these fit in with audiences and consent, see [How personalization works in Drupal](../learn/how-personalization-works.md).

## Attributes

| Attribute | Values | Kept |
| :--- | :--- | :--- |
| UTM source, medium and campaign | The values you allow, or `other` | First touch and latest touch |
| Referrer | `search`, `social`, `direct`, a domain you allow, or `other` | First touch and latest touch |
| Landing section | Sections you define by path | First touch |
| Returning visitor | `yes` when the first visit was more than 30 minutes ago | The time of the first visit |
| Country, continent, EU visitor | From [GeoIP](geoip.md) or a CDN header | First touch |
| Device type | `desktop`, `tablet` or `mobile` | Not kept: read from each request |
| Audiences | Yes or no, from Mautic or your own module | See [Mautic](#mautic) |
| Site parameters | Query parameters or cookies you define, with allowed values | First or latest value |

**First touch** is the first value seen, and never changes. **Latest touch** changes each time the visitor arrives from outside the site.

## Choose a consent mode

Until you choose a consent mode, the module does nothing: every attribute is `unknown`, and the status report shows an error. The `optimize` recipe chooses Klaro. Without the recipe, go to **Configuration > System > Visitor attributes** (`/admin/config/system/visitor-attributes`):

| Consent mode | What happens |
| :--- | :--- |
| **Not configured: do nothing** | The default. Nothing is captured, read or stored. |
| **Ask a consent manager** | Values are stored only for visitors who agreed. Enable `visitor_attributes_klaro` to use [Klaro](https://www.drupal.org/project/klaro). |
| **No consent required** | Values are stored for every visitor. You have to confirm that your site doesn't need consent. |

With Klaro:

- Visitors agree to a service called **Visitor attributes**. It is off until they do.
- Klaro must store its decisions in a **cookie**, not in local storage. Drupal has to see the decision too.
- When a new service is added to Klaro, it asks visitors again. Until they answer, their earlier decisions don't count.

[Consent and GDPR](../privacy/consent-and-gdpr.md) describes what happens before and after consent, and when a visitor withdraws it.

## Allow the values you use

Under **UTM parameters**, list the allowed values for each parameter, one for each line. Anything else is stored as `other`. This matters in two ways: a condition can only match a value on the list, and visitors can't fill your caches and reports with made-up values.

**Landing sections** and **Referrer** work the same way: you define the values, and the rest is grouped. Under **Referrer**, also list sites that visitors pass through, such as payment pages, so that returning from them doesn't count as a new arrival.

## How it affects caching

- Pages vary by the attributes that their rules use, not by visitor. Each has a cache context such as `visitor_attribute:country`.
- A page that uses an attribute isn't stored in Internal Page Cache, and Drupal marks it `private` for proxies. Dynamic Page Cache works.
- Avoid visitor rules in a header or footer: they affect every page.

See [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md).

### The cookie that scripts can read

The main cookie, `visitor_attributes`, is signed, and scripts can't read it. Rules that run [in the browser](../edge-caching/portable-conditions.md#browser-mode) need a second cookie. It is off by default. To turn it on, open **Browser-readable cookie (Portable Conditions)** and check **Mirror allowlisted attributes to a browser-readable cookie**. It is named `visitor`, and holds only the attributes you select there.

## Mautic

With this integration, a rule can say "in the segment VIP customers". You need:

- Mautic 7.2 or later
- [Mautic Audiences](https://www.drupal.org/project/mautic_audiences) 1.4 and [Advanced Mautic Integration](https://www.drupal.org/project/advanced_mautic_integration) 1.7, or later

### Set it up

1. **Install.** Use the [`optimize_mautic` recipe](recipes-and-installation.md#optimize_mautic), which also makes the choices marked *recipe* below. Or run:

    ```bash
    composer require drupal/visitor_attributes_mautic
    drush pm:install visitor_attributes_mautic mautic_audiences_klaro
    ```

2. **Connect to Mautic** at `/admin/config/services/adv-mautic`. Enter the base URL, and the API URL and user. Keep the password out of configuration: choose a key from the [Key](https://www.drupal.org/project/key) module, or set it in `settings.php`:

    ```php
    $config['advanced_mautic_integration.settings']['api']['password'] = getenv('MAUTIC_API_PASSWORD');
    ```

3. **Set short time limits** on the same page: **Request timeout** 2 seconds and **Connect timeout** 1 second. The defaults are 10 and 3. *(recipe)*
4. **Make tracking wait for consent,** if your site asks for it. On the same page, check **Load the tracker only after the visitor consents**. It is off by default. *(recipe)*
5. **Set up the webhook** that tells Drupal when a contact changes, as the README of Mautic Audiences describes. Put its secret in `settings.php`:

    ```php
    $settings['mautic_audiences.webhook_secret'] = getenv('MAUTIC_WEBHOOK_SECRET');
    ```

6. **Use one consent decision everywhere.** Mautic Audiences has a consent setting of its own. Its Klaro submodule must look at the same Klaro service, `visitor_attributes`. If the two disagree, the status report warns. *(recipe)*
7. **Select the provider.** At `/admin/config/system/visitor-attributes`, under **Audiences**, choose **Mautic Audiences**. *(recipe)*
8. **Define audiences** at `/admin/config/system/visitor-attributes/audiences`. Each has a name and a provider key: `segment:vip-customers` for a Mautic segment alias, or `tag:trial` for a tag.
9. **Check the status report.**

If Mautic is on another subdomain, it also needs CORS and a shared cookie domain. The [Mautic setup guide](https://git.drupalcode.org/project/visitor_attributes_mautic/-/blob/1.0.x/MAUTIC-SETUP.md) goes through that, and through a local test installation with DDEV.

### Use an audience

An audience is a condition, a token and an ECA condition like any other attribute. You can also choose it directly in the rule of a conditional container, without a Context. Only audiences you defined are offered, not every segment in Mautic.

!!! tip "Do this with AI"
    Ask the [assistant in Canvas](../ai-mcp/canvas-assistant.md) "Is Mautic connected, and which segments can we use?" Anyone who may use Contexts in rules can ask that. It can't create a segment in Mautic, and it lists segments that aren't defined as audiences yet: define those first.

### A page never waits for Mautic

While Drupal builds a page, it reads only what it already knows about the visitor. If it knows nothing yet, the visitor sees the **Default**, and Drupal asks Mautic after it has sent the page, or on cron. The next page can use the answer.

So expect delays:

- **On the first visit** the visitor has no Mautic cookie. No audience matches.
- **A segment changes only when Mautic recalculates it,** in its own cron job (`mautic:segments:update`).
- **Drupal keeps an answer** for up to 5 minutes for anonymous visitors, unless the webhook reports a change first.

If Mautic fails, visitors see the Default and the site stays as fast as before. After a failure, Drupal stops asking for a minute. These are the settings of `visitor_attributes_mautic.settings`. There is no form: change them with `drush config:set`.

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| `circuit_breaker_threshold` | `1` | Failures in a row before Drupal stops asking |
| `circuit_breaker_cooldown` | `60` | Seconds until it tries again |
| `negative_cache_ttl` | `60` | Seconds before it asks again about a contact whose lookup failed |
| `warm_rate_limit` | `120` | New lookups per minute, for the whole site |
| `warm_on_terminate` | `true` | Ask right after sending the page. If `false`, only cron asks. |
| `split_scripts.enabled` | `true` | Use the [two tracking scripts](#mautics-tracking-script-and-consent) of Mautic 7.2 |
| `cookie_domain` | empty | The shared domain of Mautic's cookies, such as `.example.com`, so they can be deleted |

[ADR-008](../decisions/adr-008-mautic-async-lookup.md) explains this design, and [ADR-011](../decisions/adr-011-audiences.md) why audiences are yes or no attributes.

### Mautic's tracking script and consent

Mautic 7.2 splits its script in two, and this module loads them separately:

| | Before consent | After consent |
| :--- | :--- | :--- |
| `mautic-essential.js` | Loaded from your Mautic server, with tracking off, **unless Advanced Mautic Integration waits for consent** | Loaded |
| `mtc.js`, the tracker | Not loaded | Loaded. It sets Mautic's cookies and sends one page view. |

!!! important "No request to Mautic before consent"
    `mautic-essential.js` sets no tracking cookie, but loading it is a request: your Mautic server receives the visitor's IP address, as any web server does. Turn on **Load the tracker only after the visitor consents** in Advanced Mautic Integration (the `optimize_mautic` recipe does), and nothing is requested from Mautic until the visitor agrees. Visitor Attributes: Mautic 1.0.0-beta3 and earlier loaded this script before consent anyway.

Advanced Mautic Integration has a tracker too. While its option **Load the tracker only after the visitor consents** is off, it loads `mtc.js` for **every** visitor, whatever they chose. The status report warns about this.

With the option on, its own tracking of page views, clicks and Focus items starts only when something tells it that the visitor agreed. Its submodule `advanced_mautic_integration_klaro` does that. The recipe doesn't install it. If you want that tracking, install it and choose the Klaro service **Visitor attributes** in it, so that visitors have one switch.

When a visitor withdraws consent, tracking stops, and Klaro deletes Mautic's cookies.

### Content affinity

With consent, the page view sent to Mautic can say what the page was about, so you can build segments from it. It is off by default. The `optimize_mautic` recipe turns it on, with the content type and the landing section. The settings are in `visitor_attributes_mautic.settings`:

| Setting in `content_affinity` | Sends |
| :--- | :--- |
| `enabled` | Nothing by itself: it turns the whole feature on or off |
| `include_node_type` | The content type. `allowed_node_types` limits it to the types you list. |
| `allowed_vocabularies` | The names of the page's terms, from the vocabularies you list |
| `include_landing_section` | The visitor's landing section |
| `allowed_attributes` | Other visitor attributes you list |

Values about the visitor aren't in the page itself, so the page can still be cached.

### Forgetting a visitor

If `visitor_attributes_eca` is enabled, logging out, or the ECA action **Visitor: clear attributes**, also deletes Mautic's cookies in that browser. For a logged-in user, Drupal forgets the linked Mautic contact too.

**The contact stays in Mautic.** Delete or anonymize it there.
