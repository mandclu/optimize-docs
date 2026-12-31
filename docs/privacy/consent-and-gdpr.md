---
title: Consent and GDPR
tags:
  - privacy
  - consent
  - visitor_attributes
  - condition_analytics
---

# Consent and GDPR

This page describes what the Optimize modules store about visitors, where, for how long, and what a visitor's choice changes. Use it to write your privacy policy and to answer questions from a privacy officer.

!!! important "This isn't legal advice"
    The page describes what the software does. Whether your site meets the GDPR, the ePrivacy rules or any other law depends on your site, your settings and the other services you use. Ask someone qualified.

## In short

- **Nothing happens until you choose a consent mode.** Before that, no visitor data is captured, read or stored.
- **With a consent manager, nothing is stored in the browser before the visitor agrees.**
- **What is known about a visitor lives in cookies in their own browser,** not in Drupal's database.
- **Drupal's reports hold counts,** without IP addresses, browser details or visitor IDs.
- **Your outside services follow their own rules.** Mautic, Google Analytics and the others keep what they receive.

## The three consent modes

You choose one at `/admin/config/system/visitor-attributes`. The [`optimize` recipe](../site-building/recipes-and-installation.md#optimize) chooses the second, with Klaro.

| Mode | Effect |
| :--- | :--- |
| **Not configured: do nothing** (default) | No visitor attributes and no analytics. The status report shows an error. |
| **Ask a consent manager** | The visitor's choice in Klaro decides. The rest of this page describes this mode. |
| **No consent required** | Every visitor is treated as if they had agreed. You have to confirm this choice, and it is your responsibility. |

Klaro has one service for all of this, **Visitor attributes**, which is off until the visitor turns it on. It covers attributes, experiments, and the Optimize scripts of outside tools. A visitor can't agree to some of these and refuse others.

## Before consent

Drupal builds a page for a visitor who hasn't chosen, or who refused:

| What | What happens |
| :--- | :--- |
| Cookies | None of the cookies [listed below](#cookies-and-browser-storage) is set, except Klaro's own once the visitor chooses |
| Campaign, referrer, path and device type | Used for this one page, then forgotten |
| Country, audiences, returning visitor | Unknown. The country isn't looked up. |
| A/B tests | The visitor sees the control version, and isn't counted |
| Multivariate tests | The visitor sees the first version |
| GrowthBook and PostHog flags | The visitor sees the Default |
| Reports | The visit isn't counted, unless you [turn that on](#counting-without-consent) |
| Outside scripts | Not loaded, [with a few exceptions](#scripts-from-outside-services) |

### Counting without consent

Condition Analytics has the setting **Unconsented visitor telemetry policy** at `/admin/config/services/condition-analytics`:

- **`skip`** (default): visitors who haven't agreed aren't counted.
- **`cookieless`**: Drupal adds them to its totals, in a separate group. It sets no cookie and stores nothing about the visitor.

`cookieless` also affects two outside tools: Umami's script then loads for everyone, and Matomo may count visits without cookies. See the table of [scripts](#scripts-from-outside-services).

## After consent

Drupal stores the visitor's attributes in a cookie, starting with the page on which the visitor agrees. Two effects of that:

- **The campaign can be lost.** A visitor who agrees on the page they landed on is remembered with their campaign. One who agrees two pages later isn't.
- **Pages become personal.** Drupal marks them `private`, so a proxy or CDN doesn't store them. See [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md).

### Cookies and browser storage

Most sites set only the first three. The others appear when you use the feature named.

| Name | Holds | Set by | Kept for |
| :--- | :--- | :--- | :--- |
| `klaro` | The visitor's choices | Klaro | 180 days, Klaro's default |
| `visitor_attributes` | The visitor's attributes, the time of the first visit, and the last variants seen. Signed, and scripts can't read it. | Visitor Attributes | 30 days after the last change |
| `ca_ab` | A random ID, and the visitor's versions in A/B tests. Scripts can't read it. | A/B tests | 30 days |
| `visitor` | A copy of a few attributes that you select | Browser evaluation, if [turned on](../site-building/visitor-attributes-and-mautic.md#the-cookie-that-scripts-can-read) | 30 days after the last change |
| `ca_mvt` | The visitor's versions in multivariate tests | Multivariate tests | 30 days |
| `ca_seen` | The variants seen | Conversions, in the mode `browser_cookie` | 30 days |
| `ca_seen_edge` | The variants seen | Conversions, in the mode `edge` | 30 days |
| `ca_seen_posted` (local storage) | A note that the variants were reported | Conversions on cached pages | Until consent is withdrawn |
| `ca_gb_id` | A random ID | GrowthBook | 30 days |
| `ca_ph_id` | A random ID | PostHog | 90 days |
| `ca_ga4_bridge` | The Google Analytics client and session IDs | GA4 | 72 hours |

The time for the first one is a setting of Klaro. For `visitor_attributes` and `visitor` it is **Keep visitor attributes for** (`cookie_lifetime`), in days. With 0 they are deleted when the browser closes.

Outside tools also set cookies of their own, such as `_ga`, Matomo's, PostHog's and Mautic's. Look those up in each tool's documentation.

!!! note "Cookie names can differ"
    On some hosts, such as Pantheon, cookies need another name to work. A site can set one for the main cookie with `$settings['visitor_attributes_cookie_name']`.

### In Drupal's database

| Data | About one visitor? | Kept for |
| :--- | :--- | :--- |
| Counts of variants shown, conversions and participants in tests, by hour or day | No | 90 days. Totals of a running A/B test are kept while it runs. |
| Conversions by campaign and segment | No: counts only | 90 days |
| Counts of multivariate tests | No | 90 days, also while a test runs |
| Errors, as counts | No | 90 days |
| Log of paused tests | No | 365 days, or longer if you keep counts longer |
| Marks that prevent counting a visitor twice | A keyed hash of the random ID, which can't be traced back without the site's secret | About 5 minutes |
| Batches already processed | No | 7 days |
| Conversions waiting to be sent to GA4 or PostHog | Yes, for visitors who agreed: the ID the tool gave them | Until cron runs. After 72 hours, or if the visitor withdraws consent, they are sent without the ID. |
| Hashes of the tool's ID for visitors who withdrew consent | A hash | 72 hours |

The 90 days are the setting **Summary data retention** (`retention_days`), from 1 to 3650 days. Cron deletes older rows, so cron has to run.

Three things can link data to a person. All of them are your choice:

- **Variants seen, on a user, order or form submission.** `visitor_attributes_eca` can store them there, for visitors who agreed. They are then part of that record and are deleted with it.
- **Mautic contacts of logged-in users.** Mautic Audiences stores the link between an account and a contact, and the contact's segments.
- **Models you build.** An ECA model can store an attribute anywhere.

### What isn't stored

- **IP addresses.** One is used to look up the country, and forgotten. With a lookup service that has a cache, a hash of the network is kept for an hour.
- **Browser user agents.** Drupal uses them to find the device type and to ignore bots.
- **Visits.** There is no list of the pages someone viewed.

This covers the Optimize modules. The logs of your web server, CDN, or Drupal itself can hold IP addresses.

## When a visitor withdraws consent

The visitor reopens the Klaro dialog and turns off **Visitor attributes**. Then:

1. A script tells Drupal at once, and Drupal deletes the cookies of these modules listed above. The `klaro` cookie stays, because it holds the choice.
2. Klaro deletes Mautic's cookies, if you use Mautic.
3. Scripts of outside tools stop sending. This also covers pages the visitor returns to with the Back button.
4. From the next page on, the visitor is treated as before consent.

Without JavaScript, Drupal deletes its cookies on the next page it builds for the visitor.

What stays:

- **Counts.** The visits that were counted can't be taken out, because nothing links them to the visitor.
- **What outside tools received.** Ask for deletion there. Their cookies stay too, such as `_ga`, except Mautic's.
- **Variants stored on a user, order or form submission,** and the Mautic contact.

Make sure visitors can find the dialog again. Drupal CMS has a **My privacy settings** link in the footer. On other sites, check **Show Toggle Button** at `/admin/config/user-interface/klaro`, or [add a menu link](https://www.drupal.org/node/3485316).

### Erasing on request

Because attributes live in the visitor's browser, there is nothing about an anonymous visitor to look up in Drupal. To clear them without the dialog, for example when a user logs out, use the ECA action **Visitor: clear attributes**. With Mautic it also deletes Mautic's cookies and, for a logged-in user, the link to the contact. See [Forgetting a visitor](../site-building/visitor-attributes-and-mautic.md#forgetting-a-visitor).

## Scripts from outside services

What the visitor's browser loads from elsewhere, with a consent manager:

| Tool | Before consent | After consent | On withdrawal |
| :--- | :--- | :--- | :--- |
| **Mautic** | Nothing, if [Advanced Mautic Integration waits for consent](../site-building/visitor-attributes-and-mautic.md#mautics-tracking-script-and-consent). Otherwise its scripts. | `mautic-essential.js` and `mtc.js`, the tracker | Tracking stops, and Klaro deletes the cookies |
| **Google Analytics 4** | Nothing | Google's `gtag.js`, only if you set `gtag_enabled`. It is off by default, for sites that load Google's tag in another way. | Google Analytics is told that consent is denied, and turned off for the page |
| **Matomo** | With the Matomo module, its script loads, and is told to wait for consent. In `cookieless` mode it may count without cookies. | Tracks | Told to forget the consent |
| **PostHog** | Nothing | PostHog's script, only if you set `attach_tracker`. It is off by default. | Opts out and resets |
| **Umami** | Nothing, or its script if you chose `cookieless` | Umami's script, unless you turned `attach_tracker` off | Stops |
| **GrowthBook** | Nothing | Nothing. Drupal reads the feature definitions itself. | Not needed |

Three notes:

- **A script that loads is a request.** The service receives the visitor's IP address with it, even if tracking is off.
- **These scripts don't follow the "Send events" switch.** That controls what Drupal sends. To stop a script, use the setting named in the table, or for GA4, `session_bridge_enabled`.
- **Your own tags aren't covered.** If the site also loads Google's tag, Matomo or another tool in some other way, connect that to Klaro yourself.

If the consent mode is **No consent required**, these scripts load for everyone.

Drupal can also send totals and conversions to these tools from cron. The visitor's browser isn't involved. The totals contain no visitor ID. A conversion of a visitor who agreed goes to GA4 and PostHog with the ID from the tool's own cookie. See [External adapters](../experimentation/external-adapters.md).

The reports for your team draw charts with Chart.js, which their browser downloads from unpkg.com unless the library is on your site. Visitors don't load it.

## A checklist for your site

- [ ] A consent mode is chosen, and the status report has no consent warnings.
- [ ] An anonymous visitor can open the Klaro dialog, and can find it again later.
- [ ] In a private window, no cookie from the table exists before you agree.
- [ ] The network panel of the browser shows no request to an outside tool before you agree, other than those you decided to accept.
- [ ] After you turn the service off, the cookies are gone.
- [ ] Cron runs, so that old data is deleted.
- [ ] Your privacy policy names the cookies you use, and each outside service.
