---
title: Releases and contributing
tags:
  - help
---

# Releases and contributing

## Releases

Every module has its own releases on Drupal.org. The release notes are there too, with what to do before you update.

| Module | Releases |
| :--- | :--- |
| Canvas Conditional Container | [canvas_conditional_container](https://www.drupal.org/project/canvas_conditional_container/releases) |
| Visitor Attributes | [visitor_attributes](https://www.drupal.org/project/visitor_attributes/releases) |
| Visitor Attributes GeoIP | [visitor_attributes_geoip](https://www.drupal.org/project/visitor_attributes_geoip/releases) |
| Visitor Attributes Mautic | [visitor_attributes_mautic](https://www.drupal.org/project/visitor_attributes_mautic/releases) |
| Condition Analytics | [condition_analytics](https://www.drupal.org/project/condition_analytics/releases) |
| Condition Analytics MVT | [condition_analytics_mvt](https://www.drupal.org/project/condition_analytics_mvt/releases) |
| Condition Analytics GA4 | [condition_analytics_ga4](https://www.drupal.org/project/condition_analytics_ga4/releases) |
| Condition Analytics GrowthBook | [condition_analytics_growthbook](https://www.drupal.org/project/condition_analytics_growthbook/releases) |
| Condition Analytics Matomo | [condition_analytics_matomo](https://www.drupal.org/project/condition_analytics_matomo/releases) |
| Condition Analytics Umami | [condition_analytics_umami](https://www.drupal.org/project/condition_analytics_umami/releases) |
| Condition Analytics PostHog | [condition_analytics_posthog](https://www.drupal.org/project/condition_analytics_posthog/releases) |
| Portable Conditions | [portable_conditions](https://www.drupal.org/project/portable_conditions/releases) |

Which versions work together is in [Compatibility](../overview/compatibility.md).

### What the version tells you

All modules are **beta** releases. Try them on a copy of your site first. Names and defaults can still change before 1.0.0, and Drupal's security team doesn't cover beta releases.

### Update

The modules depend on each other, so update them together:

```bash
composer update 'drupal/canvas_conditional_container' 'drupal/visitor_attributes*' \
  'drupal/condition_analytics*' 'drupal/portable_conditions' --with-dependencies
drush updatedb
drush cache:rebuild
```

Then look at the status report, and export your configuration if the update changed it.

## Report a problem

Open an issue in the queue of the module on Drupal.org: `https://www.drupal.org/project/issues/<module>`. If you don't know which module it is, choose Canvas Conditional Container for the editor and rules, Visitor Attributes for visitor data and consent, and Condition Analytics for reports and experiments.

Say:

- the versions of Drupal, Canvas and the module (`composer show 'drupal/*'`);
- what you did, what you expected, and what happened;
- where the rule is evaluated: server, browser or edge;
- whether there is a CDN or proxy in front of the site;
- messages from the status report, the log and the browser console.

Leave out API keys, cookies and visitor data.

**Security problems** don't go in a public issue. [Report them to the Drupal security team](https://www.drupal.org/security-team/report-issue), which will say how to continue.

## Contribute code

The code is on Drupal's GitLab, at `https://git.drupalcode.org/project/<module>`. Work goes through an issue and a merge request, as described in Drupal's [contributor guide](https://www.drupal.org/community/contributor-guide).

- Target the branch `1.0.x`.
- Follow Drupal's coding standards.
- Add a test. The pipeline of the merge request runs the tests and the code checks.
- Give reasons in the code or the documentation, not by a step number or a link to private notes. The pipeline refuses those.
- Keep [the decisions](../decisions/index.md) in mind. A change that goes against one needs a discussion first.

## Improve this documentation

The source is on [GitHub](https://github.com/mandclu/optimize-docs), in Markdown. Open an issue there, or a pull request.

To see your changes, with Python 3.12:

```bash
python3.12 -m venv .venv
.venv/bin/pip install --require-hashes -r requirements.txt
.venv/bin/zensical serve
```

Before you open a pull request, run `.venv/bin/zensical build --clean --strict`. It stops on a broken link.

Describe what the current release does, in short sentences. Mark a feature that doesn't exist yet as **Planned**.
