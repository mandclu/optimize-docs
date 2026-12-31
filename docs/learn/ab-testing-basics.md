---
title: A/B testing basics
tags:
  - learn
  - experimentation
---

# A/B testing basics

*For marketers, editors and site owners who want to run a first test and trust its outcome. No statistics needed.*

## What makes a test credible

An **A/B test** divides visitors at random into groups. One group sees the **control**, usually the page as it is. The other sees your change. With more than two versions it's called an A/B/n test.

The random division is what makes it work. It balances what you can see about visitors, such as their device, and what you can't, such as how much of a hurry they're in. If one group then converts clearly better, the version is the likely reason, not the audience.

Drupal Optimize has A/B tests built in. They use the same Condition Groups as personalization:

- Only visitors who gave consent take part. The others see the control, and aren't counted.
- A visitor keeps the same version on every page and every visit, for as long as their cookie lasts (30 days).
- You can keep a share of visitors out of the test, to compare with.
- A test that does harm can pause itself, and Drupal can draft the winning version for you to review. It never publishes a winner by itself.

## Decide what counts before you start

If you decide afterwards what success means, you will find a number that went up. There is always one. So write down a **hypothesis** that can turn out to be false:

> Replacing the long sidebar form with a two-step form will increase completed forms by at least 15%, without lowering the quality of the leads.

Then give every number you follow one of [three roles](https://www.growthbook.io/blog/kpi-playbook-ab-testing-metrics):

| Role | How many | What it does |
| :--- | :--- | :--- |
| **Primary metric** | One | Decides whether the change goes live. For example: completed forms, orders, registrations |
| **Secondary metrics** | Two to four | Explain *why* the primary one moved: clicks on the button, steps completed in the form. They never overrule it |
| **Guardrail metrics** | Two or three | Warn of damage elsewhere: slower pages, more refunds, poorer leads |

Two examples show why one number isn't enough:

- **More clicks, same result.** A button changes from "Learn more" to "Start free trial". The share of visitors who click rises from 4.8% to 7.2%. Yet the number of sign-ups stays the same, because the extra visitors drop out in the next step. ([An illustration from Optibase](https://www.optibase.io/ab-testing-metrics).)
- **Bigger orders, less revenue.** A banner offers free shipping over $50. The average order grows from $42 to $46, but 11% fewer visitors buy. Revenue per visitor *falls* by 2.5%: 0.89 × 46 is less than 42.

### Examples for common pages

| Page | Primary | Secondary | Guardrails |
| :--- | :--- | :--- | :--- |
| **Form for leads or donations** | Completed forms | Clicks on the button, steps completed | Quality of the leads, spam, speed of the page |
| **Shop** | Share of visitors who order | Products added to the cart, steps completed in the checkout | Failed payments, refunds after 30 days, average order |
| **Membership** | Completed registrations | Use of the pricing table, clicks in the confirmation email | Support requests, members still active after 30 days |

!!! note "What Drupal counts itself"
    Form submissions, user registrations and orders. One of these is the primary metric of a test in Drupal, and all forms count together: see [What counts as a conversion](../experimentation/eca-conversions.md#what-counts-as-a-conversion). For clicks, revenue and most of the other metrics above, you need an [outside analytics tool](../experimentation/external-adapters.md) or your own records.

### Set a limit for harm

"We saw no significant harm" doesn't mean that there was none. Refunds are rare, so a short test may simply have too few of them to tell.

Set a limit first, such as "refunds may not rise by more than half a percentage point". Afterwards, compare the limit with the whole range of likely values (the *confidence interval*):

- the whole range is on the safe side of the limit: the guardrail **passes**;
- the whole range is beyond it: the guardrail **fails**, and the change doesn't go live;
- the limit falls inside the range: it's **undecided**. Be careful, or collect more data.

Drupal can watch three limits for you: too many visitors who see the Default, a drop in conversions, and errors or slow responses. See [Guardrails](../experimentation/analytics-and-mvt.md#guardrails).

## How many visitors, and how long?

"Run it for two weeks" isn't an answer. The number of visitors you need follows from four things:

| Input | Meaning | Usual value |
| :--- | :--- | :--- |
| **Baseline** | How many visitors convert now. The lower, the more visitors you need | Look it up |
| **Minimum detectable effect (MDE)** | The smallest improvement worth finding. Half as large takes about four times the visitors | Your choice |
| **Significance level** | How often you accept a false alarm | 5% |
| **Power** | How often you want to find a real improvement of that size | 80% |

<figure markdown="span">
  ![Bar chart of the total visitors needed. An A/B test needs 12,910 visitors to find a 30% improvement, 27,828 for 20%, 48,386 for 15%, 106,422 for 10% and 415,876 for 5%. A test with eight versions needs four times as many in each case.](images/sample-size-visitors.png)
  <figcaption>Visitors needed in total, for a page where 3% convert now, with 5% significance (two-sided) and 80% power. The improvement is relative: +20% means from 3.0% to 3.6%.</figcaption>
</figure>

<figure markdown="span">
  ![Bar chart of the run time in weeks at 10,000 visitors a week. An A/B test takes 2.8 weeks to find a 20% improvement and 10.6 weeks for 10%. With 4 versions it takes 5.6 and 21.3 weeks, with 8 versions 11.1 and 42.6, and with 12 versions 16.7 and 63.9.](images/test-duration-weeks.png)
  <figcaption>The same calculation as time, at 10,000 visitors a week who take part. In practice, round up to whole weeks.</figcaption>
</figure>

!!! note "With more than two versions, Drupal asks for more"
    The pictures don't correct for comparing several versions with the control, which [makes a false alarm more likely](reading-results.md#trap-2-comparing-many-things). Drupal's own estimate does. For a 20% improvement it asks for about 74,000 visitors with 4 versions instead of 55,656, and about 177,000 with 8 instead of 111,312.

Two lessons for most sites:

**Test bold changes.** Looking for a 5% improvement takes 415,876 visitors. A new form or a new offer that might bring 20% takes 27,828: just under three weeks at 10,000 visitors a week.

**Asking for consent makes a test longer.** Only visitors who agree take part. If 60% of those 10,000 agree, 6,000 a week are left, and the same test takes 4.6 weeks instead of 2.8: plan five. Use your own consent rate. Remember too that visitors who agree can differ from those who don't, so the result describes the first group.

You don't have to calculate this by hand. Ask the [AI assistant](../ai-mcp/canvas-assistant.md) for the sample size, or use [Evan Miller's calculator](https://www.evanmiller.org/ab-testing/sample-size.html), which gives the number for *each* version. Enter it when you create the test.

## Consent and the law

Drupal's A/B tests use a cookie. In much of Europe, a cookie like that needs the visitor's permission first. [Mida](https://www.mida.so/blog/ab-testing-gdpr-privacy) and [CookiePal](https://cookiepal.io/blog/do-ab-testing-tools-require-cookie-consent), two vendors in this field, describe the rules in Germany and France, and the exceptions in the United Kingdom, as of December 2026. The exceptions are narrow and differ per country.

This isn't legal advice: ask someone qualified about your site.

**Can you test the consent dialog itself?** Not with Drupal's A/B tests, because they include only visitors who have already agreed. If you use another tool, every version must offer a fair choice. The French regulator, for example, requires that [refusing is as easy as accepting](https://www.cnil.fr/en/refusing-cookies-should-be-easy-accepting-them-cnil-continues-its-action-and-issues-new-orders).

## Three ways to report a result

Drupal uses the first of these. If you add GrowthBook or PostHog, you will meet the others. Each has its own words, and mixing them leads to wrong conclusions.

| Method | What you see | What it means | The rule |
| :--- | :--- | :--- | :--- |
| **Frequentist, with a fixed end** | A p-value, such as 0.03, and a 95% confidence interval, such as +0.4% to +5.1% | "If the versions were really the same, a difference this large would be unusual." Below 0.05 is called *significant* | Decide the number of visitors first, and judge only when you have them |
| **Bayesian** | A chance to win, such as 89%, and a 95% credible interval, such as −0.8% to +5.9% | "Given what we saw, there is an 89% chance that B is better" | Easy to explain. It's not a p-value, and [looking early still misleads](http://varianceexplained.org/r/bayesian-ab-testing/) |
| **Sequential** | A p-value and an interval that stay valid at any time | "You may look every day, and stop when it's clear" | The range is wider, so small improvements take more visitors |

Who offers what, as of December 2026:

- **Drupal** uses the first method. In the leaderboard, a result is marked **Directional** until the planned visitors and days are reached. **Leader detected** means that a version is significantly better than the control.
- **GrowthBook** has all three. Bayesian is the usual starting point, and [sequential testing](https://docs.growthbook.io/statistics/sequential) works with its frequentist method, on a [paid plan](https://www.growthbook.io/pricing).
- **PostHog** has [Bayesian and frequentist](https://posthog.com/docs/experiments/statistics) statistics.

## Try it in Drupal

- [Run an A/B test](../experimentation/analytics-and-mvt.md#run-an-ab-test): plan it, create it, and read the result.
- [Use a container in an A/B test](../authoring/canvas-personalization.md#use-a-container-in-an-ab-test): put the versions on the page.
- [A/B test of a pricing page](../use-cases/index.md#ab-test-of-a-pricing-page): a demo with a winner, a test with too few visitors, and one that went wrong.

**Next guide:** [Reading results without being fooled](reading-results.md)

## Further reading

- [Trustworthy Online Controlled Experiments](https://experimentguide.com/), by Ron Kohavi, Diane Tang and Ya Xu: the standard book on the subject.
- [Guardrail metrics](https://mitzu.io/post/guardrail-metrics/): examples and limits, from Mitzu.
- [How to read experiment results in plain English](https://www.growthbook.io/insights/read-experiment-results-plain-english-growthbook-mcp), from GrowthBook.
