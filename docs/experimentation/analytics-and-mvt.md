---
title: Condition Analytics and MVT
tags:
  - experimentation
  - condition_analytics
  - condition_analytics_mvt
---

# Condition Analytics and MVT

**Status:** Available

Condition Analytics (`condition_analytics`) counts which variant of a Condition Group visitors see and which ones lead to conversions, and runs A/B tests. Everything stays in Drupal's own database. [Adapters](external-adapters.md) can also send the numbers to an external tool.

It stores counts per hour and per day, not a row per page view. It never stores IP addresses, user agents or visitor IDs. The [privacy page](../privacy/consent-and-gdpr.md) has the details.

## Set it up

1. Install the module, and a chart library:

    ```bash
    composer require 'drupal/condition_analytics:^1.0@beta'
    drush pm:install condition_analytics charts_chartjs visitor_attributes_eca
    ```

    `visitor_attributes_eca` is what counts form submissions, registrations and orders as conversions. Without it, experiments show none. The [Optimize recipe](../site-building/recipes-and-installation.md) installs all three. Other open-source chart libraries, such as `charts_echarts`, work too.

2. Choose a consent mode in Visitor Attributes. Until you do, nothing is counted.
3. Review the settings at **Configuration > Web services > Condition Analytics** (`/admin/config/services/condition-analytics`).
4. Make sure cron runs. Views are counted in a queue that cron processes.
5. Give the roles that read reports the permission **Access Condition Analytics dashboards**.

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| **Unconsented visitor telemetry policy** | Skip telemetry | Whether views by visitors without consent are left out, or counted without a cookie or identifier |
| **Summary data retention** | 90 days | Older rows are deleted by cron. A running experiment keeps all its rows |
| **Guardrail latency threshold** | 3000 ms | A response with an experiment that takes longer counts as an error. `0` turns this off |
| **Enable optional sendBeacon fallback for cached hits** | Off | Lets the browser report views of cached pages. See [Analytics beacon](../edge-caching/beacon-architecture.md) before you turn it on |

How conversions are linked to variants is one more setting, without a form field: see [Choosing how conversions are attributed](choosing-attribution.md).

## Read the reports

The reports are at **Reports** (`/admin/reports/condition-analytics`):

| Report | Path | Shows |
| :--- | :--- | :--- |
| **Personalization Overview Scorecard** | `/admin/reports/condition-analytics` | A chart per day: views, views of the Default, conversions |
| **Container & Variant Leaderboard** | `…/leaderboard` | Every variant: views, matched rule, conversion rate, uplift, status |
| **Conversion Attribution** | `…/attribution` | Conversions per variant and conversion type |
| **Campaign & Segment Attribution** | `…/segments` | Conversions per variant, campaign and audience |

**A high share of Default views** means that the rules are narrower than you thought, or that they never match.

The campaign is the visitor's **first** one. A campaign that isn't in your allowed list shows as `other`. The audience column is for sites that use [audiences](../site-building/visitor-attributes-and-mautic.md).

!!! note "Older rows have no campaign"
    Condition Analytics 1.0.0-beta5 and earlier recorded no campaign, and counted a Commerce order when its cart was created. Version 1.0.0-beta6 fixes both for new conversions. What is already recorded doesn't change.

**Export.** The reports have **Export CSV** and **Export JSON** buttons, for the last 30 days per day. Add `?days=90`, `?granularity=hour` or `?container_id=…` to the address for something else, up to 365 days.

## Run an A/B test

You need the permission **Administer Condition Analytics**. If you haven't run a test before, read [A/B testing basics](../learn/ab-testing-basics.md) first.

!!! tip "Do this with AI"
    The assistant in Canvas can calculate the size, create the experiment and build the versions in one request. See [Set up an A/B test](../ai-mcp/canvas-assistant.md#set-up-an-ab-test).

### Plan it first

Decide how many visitors the test needs before you start, and don't stop early because one version is ahead. The experiment form asks for:

- **Sample size (visitors per arm).** The default, 1000, is only a starting point: a small improvement on a low conversion rate needs many more. The tool `ca_estimate_sample_size` calculates it: ask the [AI assistant](../ai-mcp/canvas-assistant.md#set-up-an-ab-test), or use any sample-size calculator.
- **Minimum duration (days).** The default is 14. Use whole weeks.
- **Primary conversion.** Webform submissions, Commerce orders or user registrations. The winner is decided on this one only. Some Commerce orders aren't counted: see [what counts as a conversion](eca-conversions.md#what-counts-as-a-conversion) and [orders](eca-conversions.md#build-your-own).

### Create the experiment

1. At `/admin/config/services/condition-analytics/experiments`, click **Add A/B experiment**.
2. Give it a label, and fill in the plan above.
3. Under **Variants & Percentage Weights**, name the versions and divide the traffic. The weights must add up to 100. Keep a version with the ID `control`.
4. Optionally set the rest:

    | Option | Meaning |
    | :--- | :--- |
    | **Traffic allocation (%)** | The share of visitors in the experiment. The others see Default |
    | **Start date**, **End date** | When it takes new visitors |
    | **At end date** | Stop taking new visitors, or also draft the change that makes the winner the default |
    | **Local holdout percentage** | Up to 50% of visitors who are kept out of the test, to compare with |
    | **Automated guardrail pauses** | See below |

5. Save. The experiment is live as soon as it is enabled and a page uses it.
6. In Canvas, use the versions in a Condition Group: see [Personalize a Canvas page](../authoring/canvas-personalization.md#use-a-container-in-an-ab-test). Publish the page.

While an experiment is running, its versions, weights, traffic allocation and holdout are locked, because each visitor's version is calculated from them. To change them, disable the experiment and save first.

### Who is in the test

Only visitors who have given consent. Each gets a random ID in the `ca_ab` cookie, which lasts 30 days, and always sees the same version. Visitors without consent see the control version and are not in the results. Known bots are left out.

### Read the result

The leaderboard gives each experiment a status:

| Status | Meaning |
| :--- | :--- |
| **Collecting data** | No version is clearly ahead yet |
| **Leader detected** | One version converts better than control. The test is corrected for the number of versions |
| **Sample mismatch warning** | The traffic isn't divided as configured. Something is wrong with the setup: don't use the result |
| **Directional** | The planned sample or duration isn't reached yet. Don't decide on it |
| **Unverified** | Some of the views were reported by browsers, not recorded by Drupal |
| **Ended: group removed** | The Condition Group was taken off the page while the test ran. The result can't be promoted |

The experiment's rows count unique visitors, and each visitor's first conversion.

[Reading results without being fooled](../learn/reading-results.md) explains the common mistakes.

### Guardrails

A guardrail pauses an experiment that does harm. Turn on **Enable automated guardrail pauses**, and set one or more limits. Cron checks them.

| Limit | Configuration key | Pauses when |
| :--- | :--- | :--- |
| **Fallback rate ceiling (%)** | `guardrails.fallback_rate_ceiling` | Too many visitors see Default instead of a version |
| **Conversion-rate drop floor (%)** | `guardrails.conversion_drop_floor` | A version converts that much worse than control |
| **HTTP 5xx / latency error rate ceiling (%)** | `guardrails.error_rate_ceiling` | Too many responses fail or are slow |
| **Minimum sample size** | `guardrails.min_sample_size` | Not a limit: the number needed before the others are checked |

A pause needs clear evidence, not one bad hour. When it happens, the experiment's status becomes **Paused (Guardrail)**, visitors see Default, the status report shows it, and an email goes to the site's address. With GrowthBook, a linked feature can be switched off too.

### Promote the winner

Drupal never publishes a winner by itself. It can prepare the change as a Canvas draft, for a person to review and publish. A draft is made in one of two ways:

- at the end date, if **At end date** says so;
- when you [ask an AI agent for it](../ai-mcp/canvas-assistant.md#get-the-results-and-propose-a-winner), which uses the tool `ca_propose_winner`.

Both refuse while a guardrail has paused the experiment, the traffic is divided wrongly, or no version is clearly ahead. They also wait for the planned sample and duration, and for verified data. An administrator can override those last ones with a reason, which is logged.

## Multivariate tests

Condition Analytics MVT (`condition_analytics_mvt`) tests several things on a page at once, in every combination: two headlines and two buttons make four combinations. [Multivariate and advanced testing](../learn/advanced-testing.md) explains when that is worth it.

!!! warning "Most sites should run A/B tests, one after the other"
    Every combination needs enough visitors. As a benchmark, plan for more than 50,000 conversions a week, over 8 to 12 weeks. That is about 1 million visitors a week if 5% of them convert, or 1.7 million at 3%. The settings of the container warn when your traffic is below that.

### Build one

1. Install the module, for example with the `optimize_mvt` recipe.
2. In Canvas, put an **MVT Container** around the section, and enter your weekly visitors, conversion rate and the smallest effect that matters.
3. In it, place one **MVT Experiment** for each thing you test.
4. In each experiment, place an **MVT Variant** per version, with a weight. The **first variant is the baseline**, and what visitors without consent see.

!!! note "At most 16 experiments and 256 combinations"
    Eight experiments with two variants each make 256 combinations. A larger test is shown to visitors, but it can't be measured: the preview in Canvas warns you while you build it. In **Sequential A/B** mode one experiment runs at a time, and there is no limit.

To test one property of a component, such as the headline of a hero, name that property in the experiment's **Factor props**. The [operator guide](https://git.drupalcode.org/project/condition_analytics_mvt/-/blob/1.0.x/docs/mvt-guide.md) explains this and the browser mode.

A visitor's combination is kept in the `ca_mvt` cookie for 30 days.

### Read the results

They are at `/admin/reports/condition-analytics/mvt`, for roles with **Access Condition Analytics MVT reports**. A checklist says when a combination is ready:

1. **Significance:** it beats the baseline, corrected for the number of combinations (adjusted p at most 0.05), at the planned sample and duration.
2. **Two business cycles:** at least 14 days of data, or 28 for seasonal business.
3. **Novelty:** the improvement among visitors of week 3 is at most 30% smaller than in week 1.
4. **Segments:** always "Not available". MVT doesn't store segments, so check in your analytics tool that the winner doesn't lose on phones, for example.
