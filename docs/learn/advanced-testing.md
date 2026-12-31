---
title: Multivariate and advanced testing
tags:
  - learn
  - experimentation
---

# Multivariate and advanced testing

*For teams that run A/B tests regularly and want more from them. If you haven't finished a few tests yet, start with [A/B testing basics](ab-testing-basics.md).*

These are separate techniques. Pick the one that solves a problem you have.

| Technique | Use it to | Built into Drupal |
| :--- | :--- | :--- |
| [Testing inside an audience](#testing-inside-a-personalized-audience) | Prove that a personalized version works | Yes |
| [Multivariate test](#multivariate-tests) | Find the best combination of several changes | Yes, in a separate module |
| [CUPED and sequential testing](#faster-answers-from-the-same-visitors) | Get an answer sooner | No: GrowthBook has both, PostHog has CUPED |
| [Bandit](#bandits) | Earn as much as possible during a short campaign | No: GrowthBook |

## Testing inside a personalized audience

You made a spring banner for visitors from the spring campaign. Is it better for them than the general banner? As [explained earlier](planning-a-campaign.md#personalization-or-experiment), you can't tell by comparing them with everyone else. Compare them with each other: half of the *spring visitors* see the spring banner, and the other half the general one.

In Canvas, combine two rules in one container with **AND**: the audience, and the version of the test.

| Order | Conditional container | Rules |
| :--- | :--- | :--- |
| 1 | Spring banner | Spring campaign visitors **AND** Spring test: Variant A |
| 2 | General banner | Spring campaign visitors **AND** Spring test: Control |
| Default | General banner | None |

Give the control its own container, as here, even though it looks like the Default. Then only spring visitors are in the test, and everyone else stays out of the results.

Three things to know:

- **Count only the audience.** The test needs as many visitors as any other, and only spring visitors take part. For a small audience that can take months.
- **Use one experiment for one idea.** If the hero and the sidebar should change together, use the same experiment in both. Each visitor then gets the same version in both places.
- **Finish it by hand.** The [draft of a winner](../experimentation/analytics-and-mvt.md#promote-the-winner) takes the place of the whole Condition Group, so everyone would see the spring banner. If that version wins, remove the rule about the test from its container instead, keep the rule about the audience, and delete the control's container.

## Multivariate tests

It's tempting to test a new headline, image and button at once. A **multivariate test** (MVT) does that by showing every combination: two headlines, two images and two buttons make 2 × 2 × 2 = 8 combinations.

That finds something that separate A/B tests can miss: changes that **influence each other**. An [illustration from Improvado](https://improvado.io/blog/multivariate-testing) tests three parts of a checkout. One combination improves conversions by 22%, and another makes them 4% worse, although it is built from other versions of the same three parts.

Some tools that say "multivariate" run several A/B tests side by side instead, and tell you nothing about combinations. Drupal's module does show every combination. Its report compares each one with the baseline. It doesn't calculate how much each separate change contributed.

### The price is traffic

Each combination needs enough visitors of its own. For a page where 3% convert, and an improvement of 20%:

| | Visitors in total | At 10,000 visitors a week |
| :--- | :--- | :--- |
| A/B test | 27,828 | 3 weeks |
| 2 × 2: 4 combinations | about 74,000 | 8 weeks |
| 2 × 2 × 2: 8 combinations | about 177,000 | 18 weeks |

*5% significance, corrected for the number of comparisons with the baseline, 80% power, rounded up to whole weeks. Drupal's own estimate uses the same calculation.*

That is the minimum. As a benchmark, Improvado advises more than 50,000 *conversions* a week, over 8 to 12 weeks. At a conversion rate of 3 to 5% that means 1 to 1.7 million visitors a week. The benchmark is cautious, but it makes the point: this is a technique for very busy pages. Drupal's settings show a warning when you are below it.

!!! tip "Most sites learn more from A/B tests, one after the other"
    Test the boldest change first, keep the winner, and test the next one. You need fewer visitors, and each answer is easy to explain.

### Is the winner ready?

Drupal has a checklist for multivariate tests, based on the same questions as [Before you call it a winner](reading-results.md#before-you-call-it-a-winner): is the difference significant, did it run long enough, and does the effect last? The fourth question, whether the winner also holds for phones and for returning visitors, is one that Drupal can't answer. Check that in your analytics tool. See [Multivariate tests](../experimentation/analytics-and-mvt.md#multivariate-tests) for the exact limits.

## Faster answers from the same visitors

These two methods need a statistics tool, such as GrowthBook. What the plans include is as of December 2026.

### CUPED

Imagine that you try to hear a whisper in a noisy room. The whisper is the effect of your change. The noise is how much visitors differ: during a test in a shop, one regular customer spends $500, and most visitors spend nothing.

**CUPED** (Controlled-experiment Using Pre-Experiment Data) removes part of the noise. It looks at what each visitor did in the days *before* the test, and subtracts what could be predicted from that. The regular customer spent a lot last month too, so that $500 says little about your change. Because the earlier behavior can't have been caused by the test, this doesn't favor either version.

<figure markdown="span">
  ![Two confidence intervals for the same experiment. The standard test gives +$2.13, with a range from −$0.14 to +$4.40 that includes zero: inconclusive. With CUPED the result is +$2.10, with a range from +$1.02 to +$3.18: significant, with 77.2% less variance.](images/cuped-confidence-intervals.png)
  <figcaption>A simulation of a shop with 1,500 returning customers in each version. What they spent before and during the test is very strongly related here (correlation 0.88), so the gain is unusually large.</figcaption>
</figure>

Real gains are smaller. According to [GrowthBook](https://www.growthbook.io/blog/what-is-a-b-testing), Netflix reported about 40% less variance for some measures of engagement, and one team at Microsoft an effect like 20% more traffic for most of its metrics.

CUPED needs a history. It helps with [existing users and stable metrics](https://www.statsig.com/blog/cuped-on-statsig), such as what returning customers spend. For new visitors there is nothing to look back at. On a site that asks for consent, only visitors who agreed earlier, and still have the same cookie, have a history.

GrowthBook has CUPED on its [Pro and Enterprise plans](https://www.growthbook.io/pricing). [PostHog has it too](https://posthog.com/docs/experiments/cuped).

### Sequential testing

With an ordinary test you may [not decide early](reading-results.md#trap-1-looking-too-early). Sequential methods are made for people who will look anyway. There are two kinds:

- **Group sequential:** you plan a few moments to look, such as once a week. It [costs only a few percent more visitors](https://confidence.spotify.com/rfp/rfp-sequential-testing), but you have to keep to the plan.
- **Always valid:** look whenever you like, and stop when it's clear. The ranges are wider. According to the same guide by Spotify, you may have to plan for 50% more visitors.

So an always-valid test ends sooner when the effect is large, and later when it's small. [GrowthBook offers this kind](https://docs.growthbook.io/statistics/sequential) with its frequentist statistics, on its paid plans. In Drupal it's [planned](../overview/architecture.md#planned).

## Bandits

A normal test keeps the split the same until the end, because its purpose is to *learn*. That has a cost: many visitors see the weaker version for weeks.

A **multi-armed bandit** moves visitors to the better version while the test runs. It's named after a player who tries several slot machines and puts more and more coins in the one that pays best. It keeps trying the others a little, in case it was wrong.

| Choose a bandit when | Choose an A/B test when |
| :--- | :--- |
| The campaign is short: a three-day sale, a year-end appeal with five headlines | You will use the result for a long time |
| Earning now matters more than knowing why | You want to know how large the difference is |
| Visitors convert at once | Conversions come days later |
| One number says it all | You have to watch several metrics |

A **contextual bandit** goes one step further, and learns which version works for which kind of visitor.

Drupal's own tests always keep the split you chose. GrowthBook has [bandits](https://docs.growthbook.io/bandits/overview) on its paid plans. In Drupal, a GrowthBook feature can [decide which variant shows](../experimentation/adapters/growthbook.md), but this site has no tested instructions for bandits. Try it on a test site first.

## When the average hides the problem

Most tests compare averages. Sometimes the average isn't what matters: a change that makes the slowest 1% of page loads much faster hardly moves it. **Quantile testing** compares a point such as "the slowest 5%" instead. Development teams use it for speed. It takes many visitors, and a tool that supports it, such as GrowthBook.

## Try it in Drupal

- [Use a container in an A/B test](../authoring/canvas-personalization.md#use-a-container-in-an-ab-test): the rules for testing inside an audience.
- [Multivariate tests](../experimentation/analytics-and-mvt.md#multivariate-tests): build one, and read the results.
- [GrowthBook](../experimentation/adapters/growthbook.md) and [PostHog](../experimentation/adapters/posthog.md): connect a statistics tool.

**Next guide:** [Growing your program](growing-your-program.md)

## Further reading

- [The original CUPED paper](https://exp-platform.com/cuped/), by a team at Microsoft.
- [Choosing a sequential testing framework](https://engineering.atspotify.com/2023/03/choosing-sequential-testing-framework-comparisons-and-discussions), from Spotify: the kinds compared.
- [Multi-armed bandits](https://www.optimizely.com/optimization-glossary/multi-armed-bandit), from Optimizely: how they work and when to use them.
