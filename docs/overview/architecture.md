---
title: Architecture
tags:
  - overview
  - canvas_conditional_container
  - visitor_attributes
  - portable_conditions
  - condition_analytics
---

# Architecture

Drupal Optimize personalizes Drupal Canvas pages, runs experiments on them and reports the results. It is a set of small modules, each with one job. A site can start with rules evaluated by Drupal and reports in Drupal, and add Mautic audiences, evaluation at the CDN, or an outside analytics tool later.

This page describes how the parts fit together. See [Compatibility](compatibility.md) for versions and requirements, and [Architecture decisions](../decisions/index.md) for the reasons behind the design.

Features are marked with one of three words:

- **Available:** built, tested and supported.
- **Experimental:** works, but depends on something unreleased or hasn't been proven in real use.
- **Planned:** not built. See [Planned](#planned).

## Layers

```mermaid
flowchart TB
  subgraph tools["AI tools (optional)"]
    agent["Canvas page agent"]
    mcp["MCP clients"]
  end
  subgraph authoring["Authoring"]
    canvas["Drupal Canvas"]
    ccc["Condition Groups and Conditional Containers"]
    ctx["Context"]
  end
  subgraph visitor["Visitor data"]
    consent["Consent manager (Klaro)"]
    va["Visitor Attributes"]
    mautic["Mautic audiences (optional)"]
    geo["GeoIP (optional)"]
  end
  subgraph measure["Measurement"]
    ca["Condition Analytics"]
    mvt["MVT (optional)"]
    sinks["GA4, GrowthBook, Matomo, Umami, PostHog (optional)"]
  end
  portable["Portable Conditions (optional): browser and Cloudflare Workers"]

  agent -->|drafts| canvas
  mcp -->|drafts| canvas
  canvas --> ccc
  ctx -->|rules| ccc
  va -->|conditions| ctx
  consent -->|allows storage| va
  mautic -->|yes or no audiences| va
  geo -->|country| va
  ctx -->|compiled rules| portable
  portable -->|chosen variant| ccc
  ccc -->|exposures| ca
  va -->|variants seen, conversions| ca
  mvt --> ca
  ca -->|counts| sinks
```

| Layer | Modules | Job | Status |
| :--- | :--- | :--- | :--- |
| **Variants** | `canvas_conditional_container` | Adds two components to Canvas: the Condition Group, which shows the first variant that matches, and the Conditional Container, which shows its content when its rules pass. | Available |
| **Rules** | `context` | Reusable, named sets of conditions. A rule in a container refers to one. | Available |
| **Visitor data** | `visitor_attributes`, `visitor_attributes_klaro`, `visitor_attributes_geoip`, `visitor_attributes_eca` | Remembers a small set of allowed values about the visitor, with consent, in one signed cookie. Provides conditions, tokens and cache contexts for them. | Available |
| **Behavioral audiences** | `visitor_attributes_mautic` | Turns Mautic segments and tags into yes or no audiences. Rendering never waits for Mautic. | Available |
| **Measurement** | `condition_analytics`, `condition_analytics_mvt` | Counts exposures and conversions, runs A/B and multivariate experiments, and reports on them. | Available |
| **Outside analytics** | `condition_analytics_ga4`, `_growthbook`, `_matomo`, `_umami`, `_posthog` | Sends exposures to one outside tool each. GrowthBook and PostHog can also choose the variant. | Available |
| **Portable rules** | `portable_conditions` | Compiles rules so the browser or a Cloudflare Worker can evaluate them, and cached pages can still be personalized. | Available |
| **AI tools** | Six `*_tools` submodules | Let an AI assistant read the setup and draft changes for a person to review. | Available |
| **Streaming** | `big_pipe_sessionless` | Streams personalized parts of a page to anonymous visitors. | Experimental |

The layers don't know about each other's internals. `canvas_conditional_container` doesn't know where visitor data comes from: it asks a *visibility provider* whether a reference passes. `visitor_attributes` knows nothing about Canvas or Mautic.

## Three rules that never change

!!! danger "Security and privacy"
    1. **Never use personalization for access control.** Visitors can fake query strings, cookies, referrers and browser details, and can read rules that run in the browser. Never use any of them to protect content, grant roles or enforce a security boundary.
    2. **No consent, no storage.** Until a consent mode is configured, Visitor Attributes stores nothing and its attributes can't be used. Once consent is managed by a consent tool, a value is stored only after the visitor agrees.
    3. **No personal data in analytics.** Condition Analytics stores counts. Its tables and queues never hold IP addresses, browser user agents or visitor IDs. One exception is described under [Experiments](#experiments).

## From request to report

### 1. Visitor data and consent

`visitor_attributes` has [three consent modes](https://git.drupalcode.org/project/visitor_attributes/-/blob/1.0.x/README.md): not configured (the default), managed by a consent tool, and not required. When a consent tool manages it and the visitor hasn't agreed, only facts that come with the request itself, such as the campaign in this page's address or the device type, may be used, and only for that one response. They aren't stored. The country isn't looked up without consent.

With consent, the values go in one signed `HttpOnly` cookie, named `visitor_attributes`, kept for 30 days by default. There is no PHP session. Campaign and referrer values that aren't on the site's lists become `other`, which keeps both the cookie and the number of cached variations small.

See [Visitor Attributes and Mautic](../site-building/visitor-attributes-and-mautic.md) and [Consent and GDPR](../privacy/consent-and-gdpr.md).

### 2. Choosing a variant

A Condition Group holds variants in order and a Default. It shows the first variant that matches, or the Default when none does. The Default is optional: with none, the group shows nothing.

A Conditional Container has groups of rules. Each rule names a visibility provider and a reference, and can be negated. Rules in a group combine with AND or OR, and so do the groups. A rule that refers to something missing or disabled hides the container, even in an OR: it *fails closed*. See [ADR-005](../decisions/adr-005-condition-group-semantics.md).

| Provider | Passes when | Module |
| :--- | :--- | :--- |
| `context` | The Context's conditions are met | `canvas_conditional_container` |
| `ab_split_test` | The visitor is in this arm of an experiment | `condition_analytics` |
| `mautic_segment` | The visitor is in the audience, which stands for a Mautic segment or tag | `visitor_attributes_mautic` |
| `growthbook` | The GrowthBook feature or variation applies | `condition_analytics_growthbook` |
| `posthog` | The PostHog flag or variant applies | `condition_analytics_posthog` |

Drupal builds each variant to find out whether it matches, and sends only the chosen one to the visitor. Browser evaluation is the exception: [every variant is in the page source](#where-rules-are-evaluated).

### 3. Counting exposures and conversions

When a Condition Group resolves, it dispatches an event ([`ConditionGroupResolvedEvent`](https://git.drupalcode.org/project/canvas_conditional_container/-/blob/1.0.x/src/Event/ConditionGroupResolvedEvent.php)). `condition_analytics` collects these in memory, adds them to a queue after the response is sent, and cron adds them to hourly and daily totals. No row is written for each page view.

To credit a conversion, the site has to remember which variants the visitor saw. The `visitor_attributes` cookie holds the latest 10, and keeps those of running experiments longest. When the visitor registers, submits a Webform or places a Commerce order, `visitor_attributes_eca` reports a conversion with that list, and `condition_analytics` counts it for each variant. A setting decides how variants that the browser or the Worker chose, or that arrived late in the page, are recorded: see [Choosing how conversions are attributed](../experimentation/choosing-attribution.md) and [ADR-007](../decisions/adr-007-seen-variant-storage.md).

`condition_analytics` counts nothing for visitors who haven't consented, unless you set `unconsented_policy` to `cookieless`. That setting covers counting only. It never allows visitor data to be stored.

### 4. Reports and the next change

The reports are Drupal Views at **Reports > Condition Analytics** (`/admin/reports/condition-analytics`): an overview, a leaderboard of containers and variants, conversion attribution, and attribution by campaign and segment. They draw charts with the [Charts](https://www.drupal.org/project/charts) module and can be exported as CSV or JSON. The totals use Drupal's database API and are tested on MySQL or MariaDB, PostgreSQL and SQLite.

Editors make the next change in Canvas. AI assistants and winner proposals can write a draft, but only a person publishes. See [ADR-004](../decisions/adr-004-human-in-the-loop-publishing.md).

## Caching

Pages vary by the attributes their rules use, not by visitor. Each attribute has its own cache context with few possible values.

| Cache | Page with server-side visitor rules |
| :--- | :--- |
| Dynamic Page Cache | Works, one entry for each combination of values used |
| Internal Page Cache | Skipped for pages that use a visitor attribute |
| CDN or Varnish | Must not store the page: Drupal marks it private |

Only pages that use an attribute pay this cost, but a rule in the header or footer affects every page. To cache personalized pages at the CDN, move the rules out of Drupal, as described next. See [Reverse proxies, Varnish and CDNs](../edge-caching/reverse-proxies-and-cdns.md).

## Where rules are evaluated

Each Condition Group variant is evaluated in one of three places. Drupal is the default. The other two need `portable_conditions`.

| | Drupal (`server`) | Browser (`browser`) | Cloudflare Worker (`edge`) |
| :--- | :--- | :--- | :--- |
| Rules it can use | All | Rules compiled as portable | Rules compiled as portable |
| Page cached for everyone | No | Yes | Yes, one copy for each outcome |
| Unchosen variants in the page source | No | Yes | No |
| When a fact is missing | Not applicable | Default | Drupal evaluates |
| Country and continent | Yes | No | Only if the site needs no consent. Cloudflare supplies them. |

`portable_conditions` translates Context rules into [JsonLogic](https://jsonlogic.com) with a version number. Conditions that don't depend on the visitor, such as the route or the content type, are worked out in advance. The result is one of three classes: `portable`, `server-only` or `constant`. The Canvas sidebar shows it as an **Edge-ready** or **Server-only** badge.

The PHP, browser and Worker evaluators must give the same answer, so the format is strict:

- Every value comes from a [fixed list of facts](https://git.drupalcode.org/project/portable_conditions/-/blob/1.0.x/FACT_CATALOG.md), such as `visitor.campaign` or `device.type`, always in the same letter case.
- Comparisons are strict. Text is never compared with a number.
- A missing fact isn't guessed. If it could change the answer, the answer is "missing", and the fallback in the table applies.

**Browser mode** hides the variants with CSS until a script has chosen one. The script reads visitor facts from a second, readable cookie, which is off by default and holds only the values you allow. If the script hasn't finished in 3 seconds, or JavaScript is off, the visitor sees the Default.

**Edge mode** is off until you turn it on. The Worker works out the outcome of each group and sends it to Drupal in a header with a shared secret. It removes any such header that a visitor sends. The Worker caches a response only when Drupal says so in `CDN-Cache-Control`, and keys it by address and outcome. It never caches a response for a logged-in visitor or one that sets a cookie.

See [Portable Conditions and Cloudflare Workers](../edge-caching/portable-conditions.md) and [ADR-002](../decisions/adr-002-jsonlogic-over-cel.md).

### The analytics beacon

In browser mode, the browser chooses the variant, so Drupal can't count the exposure. An optional beacon lets the browser report it. It is off by default, and the `optimize_edge` recipe turns it on.

The beacon covers only what the browser chose. When a CDN or the Worker answers with a stored page whose variant was chosen before, that view isn't counted.

There are two endpoints: a Drupal route, and a small PHP script that uses Redis and doesn't start Drupal. Both check a signature made when the page was rendered, a list of known containers and variants, the visitor's consent and size limits.

A signature on a cacheable page is the same for everyone, so a beacon can be sent again. Two consequences follow. When the beacon is on, limit requests per IP address at your CDN or firewall. And beacon counts are marked unverified: a winner measured with them is never promoted without an administrator's confirmation. See [Analytics beacon](../edge-caching/beacon-architecture.md) and [ADR-003](../decisions/adr-003-hardened-beacon-deferral.md).

## Experiments

`condition_analytics` runs A/B and A/B/n experiments inside Condition Groups. A visitor who consents gets a random ID in the cookie `ca_ab`. The arm is worked out from that ID and the experiment, so it stays the same, and it is never stored in Drupal. An experiment can hold back up to 50% of visitors as a comparison group.

Results count unique enrolled visitors. To count a visitor once, a table holds a salted hash for about five minutes. This is the exception to "no visitor IDs" above.

The statistics are fixed-horizon tests. You set a sample size and a minimum duration in advance, and results before then are directional. With more than two arms, the tests are corrected for multiple comparisons (Holm).

Two kinds of automation are different on purpose:

- **Safety pauses are automatic.** If an experiment crosses a limit you set, for errors, fallbacks or lost conversions, it pauses and visitors see the Default.
- **Promotion isn't.** A winner becomes a Canvas draft, and only if the experiment passes [the eligibility checks](https://git.drupalcode.org/project/condition_analytics/-/blob/1.0.x/src/Service/PromotionEligibility.php).

`condition_analytics_mvt` adds multivariate tests, which vary several elements at once. They need far more traffic: it warns when a site has 50,000 or fewer conversions a week. See [Condition Analytics and MVT](../experimentation/analytics-and-mvt.md).

## Outside services

### Mautic

Mautic segments and tags become audiences in Visitor Attributes, such as `vip`. Conditions, tokens and ECA models use the audience and don't know it comes from Mautic. See [ADR-011](../decisions/adr-011-audiences.md).

Rendering reads only what is already stored in Drupal. If nothing is stored yet, the visitor sees the Default and a job fetches the audience after the response or on cron. If Mautic fails, a circuit breaker stops the jobs for a while. See [ADR-008](../decisions/adr-008-mautic-async-lookup.md) and [ADR-009](../decisions/adr-009-mautic-audiences-dependency.md).

### Analytics tools

Each analytics tool has its own module. There are two paths, described in [ADR-006](../decisions/adr-006-vendor-neutral-sinks.md):

- **In the browser,** the tool's own tracker sends the exposure, after consent, with its own visitor ID. Drupal never sees or stores that ID.
- **From Drupal,** cron sends totals without any visitor ID.

| Tool | Adds | Keep in mind |
| :--- | :--- | :--- |
| [Google Analytics 4](../experimentation/adapters/ga4.md) | Exposures as events in GA4 | Sends data to Google |
| [GrowthBook](../experimentation/adapters/growthbook.md) | Feature flags and experiments, evaluated in Drupal from cached definitions | Statistics need GrowthBook and its data source |
| [Matomo](../experimentation/adapters/matomo.md) | Exposures as events | Totals from Drupal count as one impression each |
| [Umami](../experimentation/adapters/umami.md) | Exposures as events, without cookies | A session lasts one day |
| [PostHog](../experimentation/adapters/posthog.md) | Exposures as events, and feature flags | A flag that isn't cached is looked up while the page renders, with a time limit |

## AI tools

Six submodules offer the same operations as [Tool API](https://www.drupal.org/project/tool) plugins. Each tool declares its inputs and checks the user's permissions when it runs. Two kinds of client use them:

- **The Canvas page agent.** It hands personalization and experiment requests to a separate agent that has these tools. See [ADR-010](../decisions/adr-010-canvas-agent-delegation.md).
- **MCP clients,** such as Claude Desktop, through the [MCP Server](https://www.drupal.org/project/mcp_server) module.

Tools that change a page write a Canvas draft and never publish. A few tools change other things directly: they can save a Context, add an allowed campaign value, create or freeze an experiment, or switch a GrowthBook feature. See the [Tool reference](../ai-mcp/tool-reference.md).

## Modules

Indented modules are submodules or need the module above them.

```text
canvas_conditional_container          needs canvas, context
└─ canvas_conditional_container_tools
visitor_attributes
├─ visitor_attributes_klaro           needs klaro
├─ visitor_attributes_eca             needs eca
├─ visitor_attributes_tools
├─ visitor_attributes_geoip           separate project
└─ visitor_attributes_mautic          separate project; needs mautic_audiences
   └─ visitor_attributes_mautic_tools
condition_analytics                   needs canvas_conditional_container,
│                                     visitor_attributes, charts
├─ condition_analytics_tools
├─ condition_analytics_mvt            separate project
│  └─ condition_analytics_mvt_tools
├─ condition_analytics_growthbook     separate project
│  └─ condition_analytics_growthbook_tools
├─ condition_analytics_ga4            separate project
├─ condition_analytics_matomo         separate project
├─ condition_analytics_umami          separate project
└─ condition_analytics_posthog        separate project
portable_conditions                   no module dependencies; works with context,
                                      canvas_conditional_container and
                                      visitor_attributes when they are installed
big_pipe_sessionless                  optional; not part of Optimize
```

## Recipes

Every recipe below builds on `optimize`, the base. Apply only those you need. See [Recipes and installation](../site-building/recipes-and-installation.md).

```text
optimize                      Canvas, containers, Context, Visitor Attributes,
│                             Klaro, ECA conversions, Condition Analytics, Charts
├─ optimize_geo               country from a MaxMind database
├─ optimize_mautic            Mautic audiences
├─ optimize_edge              portable rules and the beacon
├─ optimize_mvt               multivariate tests
├─ optimize_ai                AI tools, page agent and MCP
├─ optimize_ga4, optimize_growthbook, optimize_matomo,
│  optimize_umami, optimize_posthog
└─ optimize_demo              all of the demos below
   ├─ optimize_demo_campaigns
   ├─ optimize_demo_device_returning
   ├─ optimize_demo_ab
   ├─ optimize_demo_audiences
   ├─ optimize_demo_geo       builds on optimize_geo
   ├─ optimize_demo_mvt       builds on optimize_mvt
   └─ optimize_demo_ai        builds on optimize_ai

visitor_attributes_example, visitor_attributes_eca_example
                              examples that don't need optimize
```

`optimize_edge` installs `portable_conditions` but leaves edge mode off, because it needs a Worker and a shared secret.

## Known limitations

- **Pages with visitor rules aren't cached as a whole** unless the rules run in the browser or at the edge. A Drupal Canvas feature that would let only the personalized part vary isn't in a release yet, so today the whole page varies.
- **Browser evaluation works only inside a Condition Group.** A Conditional Container on its own that is set to the browser is evaluated by Drupal. Edge evaluation works for both.
- **Views that the Worker serves from its cache aren't counted.**
- **Cloudflare is the only edge runtime.** Varnish can't evaluate the rules.
- **In browser mode, all variants are in the page source,** and rules that use the country never match.
- **With a consent manager, the Worker leaves country rules to Drupal.** It can't tell whether this visitor agreed.
- **Beacons can be replayed.** Limit requests at your CDN, and treat those counts as unverified.
- **Checking an experiment early isn't corrected for.** Wait for the planned sample and duration.
- **Consent is all or nothing in the Klaro integration.** One Klaro service covers every attribute.
- **Multivariate tests cover one place on the page.** Elements in different regions can't share a test.
- **MVT readiness doesn't check segments.** Whether a winner loses in some segment is reported as not available.
- **AI tools work with one Canvas agent,** `drupal_canvas_page_agent`, and a long request runs as one HTTP request, so a proxy can time it out.
- **Multivariate tests have at most 16 experiments and 256 combinations.** The preview in Canvas warns about a larger one: see [Multivariate tests](../experimentation/analytics-and-mvt.md).

## Planned

None of this is built, and there are no dates.

- Browser evaluation for a Conditional Container outside a Condition Group
- Varying only the personalized part of a page, once Canvas supports it
- A base recipe that doesn't require Klaro
- Separate consent for groups of attributes, through several Klaro services
- Using the country for one response without storing it, before consent
- Sequential testing, so an experiment can be checked at any time
- Beacon protection for each request, with edge tokens or a challenge such as Turnstile
- ECA models as a second source of portable rules
- Conditions set directly on a container, without a Context
- Multivariate tests across page regions
