---
title: QA checkpoints
tags:
  - qa
---

# QA checkpoints

Checks to do by hand before you put personalization on a live site, or after a large update. The modules have automated tests. These checks show that they work together with your theme, your consent dialog and your hosting.

Do the first checkpoint always, and the others if you use what they cover.

## Prepare

- Use a copy of your site, or a demo site with the [demo recipes](../use-cases/index.md#try-the-demos).
- Use an editor's account, not an administrator's. It shows whether the permissions are right.
- Use two separate browser profiles for visitors: **A** agrees to the consent dialog, **B** refuses. Stay logged out in both.
- To become a new visitor again, delete the site's cookies.
- Check that `/admin/reports/status` has no errors from the Optimize modules.

## 1. Rules, consent and reports

### In the Canvas editor

| Do this | Expect |
| :--- | :--- |
| Add a Condition Group with a Conditional container, and click **+ Add rule group** | A rule with a field that suggests Contexts as you type |
| Choose a Context | A summary at the top of the rules, such as "Visible when Returning visitor is active" |
| Click `is` in the rule | It changes to `not`, and the rule turns red |
| Add a second rule, and click **AND \| OR** between them | Both rules change together, and so does the summary |
| Add the same condition twice in one group | It is refused |
| Put a container without rules above another variant | The lower one is grayed out, with a warning on the group |
| Delete a Context that a rule uses, then publish | Publishing is refused, until you change the rule |

### As a visitor

Use a page with a variant for a campaign, such as `/demo-landing`. Add `?utm_campaign=spring` to the address.

| Do this | Expect |
| :--- | :--- |
| Profile A: open the address and agree | The campaign's variant, at the latest on the next page view |
| Profile A: open the page without the parameter | The same variant |
| Profile B: open the address and refuse | The campaign's variant, on this page only, because the address says so. No `visitor_attributes` cookie |
| Profile B: open the page without the parameter, after A did | Default, never A's variant |
| Profile A: withdraw consent, and open another page | Default. The `visitor_attributes` cookie is gone |
| Look at the page source in both profiles | Only the variant that is shown, if Drupal evaluates the rules |

### In the reports

1. Submit a form in profile A.
2. Run `drush cron`.
3. Open `/admin/reports/condition-analytics`. The views of profile A are there. Those of B are only there if you count visitors without consent.
4. Open the **Conversion Attribution** report. The submission counts for the variant A saw.
5. Use **Export CSV**. The file opens and has the same numbers.

## 2. Experiments

Use a page with an A/B test, such as `/demo-pricing`.

| Do this | Expect |
| :--- | :--- |
| Profile A: open the page several times | Always the same version. A `ca_ab` cookie |
| Profile B: open the page | The control version. No `ca_ab` cookie |
| Delete the cookies of A, agree again, and repeat this a few times | Sometimes the other version |
| Change the weights of a running experiment | It is refused |
| Open the **Container & Variant Leaderboard** | **Directional** until the planned sample and duration are reached |

In the demo, also check that `ab_onboarding_test` has too few visitors and `ab_broken_split` has **Sample mismatch warning**.

With an analytics adapter, look in the tool itself for `experiment_viewed` from profile A, and nothing from profile B. (Matomo shows it as an event in the category `Experiment`.) See [External adapters](../experimentation/external-adapters.md).

## 3. Mautic

| Do this | Expect |
| :--- | :--- |
| Profile B: open a page | No request for the tracker, `mtc.js`. Unless you [turned it off](../site-building/visitor-attributes-and-mautic.md#mautics-tracking-script-and-consent), `mautic-essential.js` is requested, with tracking off |
| Profile A: do something that puts the contact in a segment, and wait for Mautic to update it | The variant for that segment, on a later page view |
| Stop Mautic, or enter a wrong address for it, and open the page as a new visitor | Default, without an error or a long wait |
| Read the log afterwards | A message about the failure, without the visitor's data |

## 4. AI tools

| Do this | Expect |
| :--- | :--- |
| Ask the assistant in Canvas for a variant for an audience | A Condition Group around the existing component, with the original as the Default |
| Look at the page in profile A | Nothing has changed: it is a draft |
| Review and publish the draft, and look again | The variant |
| Ask it for something the account has no permission for, such as a new experiment | It says that it can't |
| Connect an MCP client with an account that can't publish, and ask it to publish | It is refused |

## 5. Caching and the edge

For browser evaluation:

| Do this | Expect |
| :--- | :--- |
| Set **Evaluate on** to **Browser** for the variants of a group, and publish | The page's rules have an **Edge-ready** badge |
| Open the page twice in profile A | The right variant. If nothing else on the page depends on the visitor or on consent, `X-Drupal-Cache` is `HIT` |
| Turn JavaScript off | Default |
| Look at the page source | All the variants are in it. Make sure none is confidential |

For a Cloudflare Worker:

| Do this | Expect |
| :--- | :--- |
| Open a page with an edge rule twice, logged out | The second one comes from the edge |
| Send a request to the site with your own `X-Optimize-Outcome` header | It has no effect |
| Open `/portable-conditions/rules.json` in a browser | Access denied |
| Log in and open the page | It isn't served from the edge cache |

With the analytics beacon, check in the browser's network panel that the request to `/condition-analytics/beacon` succeeds in profile A, and that the views are in the reports after cron.

Then repeat the check of profile B after A from the first checkpoint, through the CDN. It is the most important one here: no visitor may get another visitor's page.

## If a check fails

See [Troubleshooting](../help/troubleshooting.md).
