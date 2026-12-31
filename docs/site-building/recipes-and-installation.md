---
title: Recipes and installation
tags:
  - site-building
  - recipes
  - optimize_demo
---

# Recipes and installation

A recipe installs a set of modules and configures them to work together. Drupal Optimize has one base recipe, `optimize`, and a recipe for each addition. Apply only those you need. For a first walkthrough, see [Getting started](../getting-started.md).

!!! note "The recipes aren't on Drupal.org yet"
    The `optimize*` recipes, and the `optimize_demo_helper` module that the demos need, aren't published yet. The `composer require` commands for them work once they are. The modules are released: you can [install them without the recipes](../getting-started.md#without-the-recipe).

## Choose your recipes

Every recipe includes `optimize`, so you don't have to apply that first.

| Recipe | Adds | Asks for |
| :--- | :--- | :--- |
| [`optimize`](#optimize) | Conditional containers, visitor attributes, consent, analytics and reports | Nothing |
| [`optimize_geo`](#optimize_geo) | The visitor's country, from a database on your server | The path of the database |
| [`optimize_mautic`](#optimize_mautic) | Mautic segments as audiences, and Mautic tracking that respects consent | The address of Mautic |
| [`optimize_edge`](#optimize_edge) | Rules that a browser or a Cloudflare Worker can evaluate, and counting of what the browser chose | Nothing |
| [`optimize_mvt`](#optimize_mvt) | Multivariate tests | Nothing |
| [`optimize_ai`](#optimize_ai) | AI tools, the agent in the Canvas editor, and MCP | Nothing |
| [`optimize_ga4`](#analytics-tools) | Google Analytics 4 | The Measurement ID |
| [`optimize_growthbook`](#analytics-tools) | GrowthBook feature flags and experiments | The API host and a tracking endpoint |
| [`optimize_matomo`](#analytics-tools) | Matomo | The tracking endpoint and the site ID |
| [`optimize_posthog`](#analytics-tools) | PostHog | The host |
| [`optimize_umami`](#analytics-tools) | Umami | The host and the website ID |
| [`optimize_demo`](#demo-recipes) | Demo pages and sample reports. **Never on a live site.** | The path of a country database |

## Install and apply a recipe

You need Drupal 11.4 or later and Drush. See [Compatibility](../overview/compatibility.md).

1. **Allow beta releases,** unless the project was made with Drupal CMS, which already does. In the project root:

    ```bash
    composer config minimum-stability beta
    composer config prefer-stable true
    ```

2. **Download the recipe** and the modules it needs, also in the project root:

    ```bash
    composer require drupal/optimize
    ```

3. **Back up the database.** Drupal can't undo a recipe.
4. **Apply it.** The path is relative to the web root:

    ```bash
    cd web
    drush recipe ../recipes/optimize
    drush cache:rebuild
    ```

    With DDEV, from the project root:

    ```bash
    ddev drush recipe ../recipes/optimize
    ddev drush cache:rebuild
    ```

5. **Check the status report** at `/admin/reports/status`. The modules report there what still has to be set up.
6. **Export the configuration** with `drush config:export` if you deploy configuration between sites.

### Questions and answers

Drush asks for the values in the last column of the table. You can leave them blank and fill them in later. To answer in the command instead:

```bash
drush recipe ../recipes/optimize_mautic \
  --input=optimize_mautic.mautic_url=https://mautic.example.com
```

Recipes never ask for passwords, API secrets or license keys. Those would end up in configuration, which is exported and often committed. The pages linked below say where each belongs.

### Applying a recipe again

You can apply a recipe again at any time, for example after an update. It creates no duplicates, and it keeps your settings and the Contexts you changed. These things do change:

- A Context or block from the recipe that you deleted comes back. So do permissions you removed from the roles it sets up.
- `optimize_edge` turns the beacon on again.
- `optimize_mautic` again requires consent for Mautic tracking, and selects Mautic as the audience provider.
- `optimize_geo` again selects the MaxMind database as the country provider.
- `optimize_ai` again selects the page agent as the main agent of the Canvas assistant, with no extra tools.
- A demo recipe sets the default theme again.

## `optimize`

It installs [Canvas](https://www.drupal.org/project/canvas), Canvas Conditional Container, Context, Condition Analytics, [Charts](https://www.drupal.org/project/charts) with Chart.js, [Klaro](https://www.drupal.org/project/klaro), and Visitor Attributes with its Klaro and ECA submodules. It doesn't install GeoIP or Portable Conditions.

It then sets up:

- **Consent.** Klaro decides whether anything is stored about a visitor. Anonymous and logged-in users get the permission **Use Klaro! UI**.
- **Four Contexts** to use as rules:

    | Context | Active when |
    | :--- | :--- |
    | **Returning visitor** | The visitor was first seen more than 30 minutes ago |
    | **Mobile visitor** | The browser is on a mobile device |
    | **Paid social visitor** | The latest campaign link had `utm_medium=paid_social` |
    | **Newsletter visitor** | The latest campaign link had `utm_source=newsletter` |

    `paid_social` and `newsletter` are added to the allowed campaign values. Yours stay.

- **Conversions,** credited to the variants a visitor saw. Drupal records those in the visitor's signed cookie.
- **A summary block,** **Personalization summary**, with the last seven days. It goes on the Drupal CMS dashboard if the site has one. Elsewhere, place it as any other block.
- **Permissions for the Content editor role:** use Contexts in conditional containers, and see the reports. The role is created if it doesn't exist.

Then check three things:

- **Visitors can give consent.** Klaro shows no dialog by default. Drupal CMS has a **My privacy settings** link in the footer. On other sites, choose a dialog mode or check **Show Toggle Button** at `/admin/config/user-interface/klaro`.
- **Settings of modules you already had.** If Visitor Attributes, Condition Analytics or Charts was installed before, its settings are kept. Make sure a consent mode is chosen at `/admin/config/system/visitor-attributes`, and a default library at `/admin/config/content/charts`.
- **Where Chart.js comes from.** Unless the library is in `web/libraries`, the browser of a person who opens a report downloads it from unpkg.com. Visitors of the site never load it.

## `optimize_geo`

It adds [Visitor Attributes GeoIP](https://www.drupal.org/project/visitor_attributes_geoip) and makes it the source of the visitor's country, in place of any other source. The recipe doesn't include a database.

```bash
drush recipe ../recipes/optimize_geo \
  --input=optimize_geo.database_path=/var/lib/GeoIP/GeoLite2-Country.mmdb
```

See [GeoIP](geoip.md) for downloading the database and keeping it up to date.

## `optimize_mautic`

It adds Visitor Attributes Mautic, Mautic Audiences and Advanced Mautic Integration, with the Klaro integration of Mautic Audiences. It selects Mautic as the audience provider, and turns on the setting that makes Mautic tracking wait for consent. Requests to Mautic get short time limits: 2 seconds in total, 1 second to connect.

It also turns on [content affinity](visitor-attributes-and-mautic.md#content-affinity): with consent, Mautic learns the content type of each page a visitor views, and their landing section.

You still have to enter the Mautic API user and password, set up the webhook, and define audiences. See [Visitor Attributes and Mautic](visitor-attributes-and-mautic.md#mautic).

## `optimize_edge`

It adds [Portable Conditions](../edge-caching/portable-conditions.md) and turns on the [browser beacon](../edge-caching/beacon-architecture.md) of Condition Analytics.

**Edge mode stays off** until you set a shared secret, deploy the Worker and turn it on: see [Set up edge mode](../edge-caching/portable-conditions.md#set-up-edge-mode).

## `optimize_mvt`

It adds [Condition Analytics MVT](https://www.drupal.org/project/condition_analytics_mvt) for tests that vary several elements at once. See [Condition Analytics and MVT](../experimentation/analytics-and-mvt.md). If you use the AI recipe too, install the AI tools for these tests separately:

```bash
drush pm:install condition_analytics_mvt_tools
```

## `optimize_ai`

It adds the AI, AI Agents and AI Context modules, the AI submodule of Canvas, an MCP server bridge, and the tools of Canvas Conditional Container, Condition Analytics and Visitor Attributes. Content editors get permission to create and edit Canvas pages, and to use the assistant. That permission [also opens two settings forms](../ai-mcp/canvas-assistant.md#install).

It doesn't choose an AI provider. Install and configure one yourself. See [Set it up](../ai-mcp/canvas-assistant.md#set-it-up).

## Analytics tools

`optimize_ga4`, `optimize_growthbook`, `optimize_matomo`, `optimize_posthog` and `optimize_umami` each install the adapter for one tool and fill in its address. They also ask whether to send events. The default is no. In a command, use `1` or `0`:

```bash
drush recipe ../recipes/optimize_matomo \
  --input=optimize_matomo.endpoint=https://matomo.example.com/matomo.php \
  --input=optimize_matomo.site_id=1 \
  --input=optimize_matomo.enabled=1
```

API keys and secrets aren't part of the recipe. See the page of each tool: [Google Analytics 4](../experimentation/adapters/ga4.md), [GrowthBook](../experimentation/adapters/growthbook.md), [Matomo](../experimentation/adapters/matomo.md), [PostHog](../experimentation/adapters/posthog.md) and [Umami](../experimentation/adapters/umami.md).

## Demo recipes

!!! danger "Never on a live site"
    The demo recipes add sample data to your reports, change the default theme to Haven's, and most of them count visitors who haven't agreed, without a cookie. Use a separate site.

`optimize_demo` applies all seven demos. Each also has a recipe of its own:

| Recipe | Shows | Page |
| :--- | :--- | :--- |
| `optimize_demo_campaigns` | Content by campaign link | `/demo-landing` |
| `optimize_demo_geo` | Content by country | `/demo-geo` |
| `optimize_demo_device_returning` | Mobile and returning visitors | `/demo-device` |
| `optimize_demo_ab` | A pricing A/B test | `/demo-pricing` |
| `optimize_demo_mvt` | A multivariate test | `/demo-mvt` |
| `optimize_demo_audiences` | A VIP audience | `/demo-audience` |
| `optimize_demo_ai` | Building pages with AI. Needs an AI provider. | `/demo-ai` |

They need the `optimize_demo_helper` module.

```bash
drush recipe ../recipes/optimize_demo
drush optimize-demo:list
```

`optimize-demo:list` shows the scenarios and which are set up. To set one up again as it was, with fresh dates in its sample reports:

```bash
drush optimize-demo:scenario ab --reset
```

### Demo panel

The demo panel has links to visit each page as a different kind of visitor. Turn on demo mode in `settings.php`, then run `drush cache:rebuild`:

```php
$settings['optimize_demo_mode'] = TRUE;
```

The panel is at `/admin/config/development/optimize-demo`, for users with the permission **Use the demo panel**.

## Examples without Optimize

Two small recipes on Drupal.org show Visitor Attributes on its own, without Canvas: [`visitor_attributes_example`](https://www.drupal.org/project/visitor_attributes_example) and [`visitor_attributes_eca_example`](https://www.drupal.org/project/visitor_attributes_eca_example).

## Remove what a recipe added

Drupal can't undo a recipe. Uninstall the modules you no longer want at **Extend > Uninstall**, or with `drush pm:uninstall`. Remove conditional containers from your pages first.
