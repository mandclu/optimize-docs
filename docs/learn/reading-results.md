---
title: Reading results without being fooled
tags:
  - learn
  - experimentation
---

# Reading results without being fooled

*For everyone who looks at test results or decides on them. Read [A/B testing basics](ab-testing-basics.md) first.*

A test can show a winner that isn't one. Four traps cause most of these mistakes. Drupal protects you from some of them. The rest is up to you.

| Trap | What Drupal does | What you do |
| :--- | :--- | :--- |
| [1. Looking too early](#trap-1-looking-too-early) | Marks early results as **Directional** | Wait for the plan to be completed |
| [2. Comparing many things](#trap-2-comparing-many-things) | Corrects for the number of versions | Decide on one primary metric |
| [3. An uneven split](#trap-3-an-uneven-split) | Shows **Sample mismatch warning** | Find the cause. Don't use the result |
| [4. Averages and novelty](#trap-4-averages-and-novelty) | Checks novelty, in multivariate tests only | Look at phones and computers separately, and at week 1 and week 3 |

## Trap 1: looking too early

You check a test every morning, and stop on the first day that the difference is significant. That feels efficient. It's the most common way to find a winner that doesn't exist.

Early numbers swing up and down. Each look is another chance to catch them at an extreme. This is called **peeking**.

<figure markdown="span">
  ![Bar chart of how often a test of two identical pages declares a winner. With one check on day 14 it does in 5.3% of the tests, and with a check on each of the 14 days in 22.6%.](images/peeking-false-positives.png)
  <figcaption>A simulation of 5,000 tests in which both pages were the same, at 5% significance. Every winner is a false alarm.</figcaption>
</figure>

With daily checks for two weeks, more than one test in five has a false winner. Over four weeks it's more than one in four.

You may look. You just can't *decide* on what you see. Wait for the number of visitors and days that you planned. If your team can't resist, use a tool with [sequential statistics](advanced-testing.md#sequential-testing), which are made for it.

One exception: stop at once when something is broken or does harm. Drupal's guardrails can do that for you.

## Trap 2: comparing many things

Test five versions against the control, or look at five metrics, and each comparison has its own 5% chance of a false alarm. Together that adds up.

<figure markdown="span">
  ![Bar chart of the chance of at least one false alarm: 5.0% with 1 comparison, 14.3% with 3, 22.6% with 5, 40.1% with 10 and 64.2% with 20.](images/multiple-comparisons.png)
  <figcaption>The chance of at least one false alarm if nothing really differs, for comparisons that don't influence each other. The small print shows the stricter limit of the Bonferroni method for each case.</figcaption>
</figure>

With 20 comparisons, a false alarm is more likely than not. Statistical tools therefore apply a **correction**:

- **Bonferroni** divides the limit by the number of comparisons: 0.05 becomes 0.01 for five. Even one false alarm stays unlikely. **Holm** gives the same protection and misses fewer real winners.
- **Benjamini-Hochberg** accepts some false alarms, and limits their *share* of the winners to 5% on average. It finds more.

The same five results, judged in four ways:

| Version | p-value | No correction (below 0.05) | Bonferroni (at most 0.01) | Holm | Benjamini-Hochberg |
| :--- | :--- | :--- | :--- | :--- | :--- |
| B: headline | 0.008 | Pass | Pass | Pass (at most 0.010) | Pass (at most 0.010) |
| C: button color | 0.018 | Pass | Fail | Fail (at most 0.0125) | Pass (at most 0.020) |
| D: customer quotes | 0.029 | Pass | Fail | Fail | Pass (at most 0.030) |
| E: short form | 0.042 | Pass | Fail | Fail | Fail (at most 0.040) |
| F: video | 0.210 | Fail | Fail | Fail | Fail (at most 0.050) |

Without a correction you would celebrate four winners.

Drupal uses Holm for the versions in a test. GrowthBook [offers Holm and Benjamini-Hochberg](https://docs.growthbook.io/statistics/multiple-corrections). No tool can correct for the metrics you look up yourself until one is positive. That's why you choose the primary metric before the start.

## Trap 3: an uneven split

You set the split to 50/50, but one version has 5,200 visitors and the other 4,800. That looks close enough. It isn't: with this many visitors, chance alone produces a gap that large less than once in 15,000 tests.

This is a **sample ratio mismatch** (SRM), and it's the smoke alarm of your experiment. Something keeps visitors out of one version, and seldom at random. Say that version B has a heavy video. Impatient visitors leave before the analytics script has loaded, and are never counted. Those who remain are the patient ones, and they convert better. B seems to win, thanks to the visitors it lost.

Drupal checks this from 100 visitors on, and shows **Sample mismatch warning** when the chance of such a split is below 1 in 1,000. It counts a visitor itself, while it builds the page, so the slow video wouldn't cause this in Drupal's own numbers. It can in a tool that counts in the browser.

### When you see the warning

Don't use the result, even if you like it. Then look for the cause. These steps are adapted from [GrowthBook's guide](https://www.growthbook.io/blog/sample-ratio-mismatch):

1. **Rule out the simple causes.** Did someone change the split or the rules during the test? Drupal locks the split while a test runs, but not the page around it. In another tool, check that you count visitors and not sessions: a version that makes people come back has more sessions.
2. **Is it one test, or all of them?** If several tests have the problem, look at what they share, such as a CDN that serves one version to everyone. An **A/A test**, with the same content in both versions, shows whether the setup itself is sound.
3. **How large is it, and which version is short?** Almost no visitors in one version means that it's broken. A small shortage often means that it's slower.
4. **When did it start?** From the first day: the setup is wrong. Halfway: something changed that day.
5. **Repair or restart?** If every visitor was recorded correctly, and only a later step such as a bot filter went wrong, repair that step and keep the test. If visitors were divided wrongly or never counted, nothing brings them back. Fix the cause and start a new test.

## Trap 4: averages and novelty

### A version that wins everywhere and loses overall

This sounds impossible:

<figure markdown="span">
  ![Bar chart of conversion rates. On desktop the variant wins with 10.0% against 8.0%, and on mobile with 3.0% against 2.0%. For all visitors together it loses, with 4.4% against 6.8%.](images/simpsons-paradox-conversion-rates.png)
  <figcaption>An invented example with 1,000 visitors in each version.</figcaption>
</figure>

The second picture explains it. The control got mostly desktop visitors, who convert well on any page. The variant got mostly phones.

<figure markdown="span">
  ![Bar chart of the visitors in each version. The control has 800 desktop and 200 mobile visitors. The variant has 200 desktop and 800 mobile visitors.](images/simpsons-paradox-traffic-mix.png)
  <figcaption>The same example: the two versions had a very different mix of visitors.</figcaption>
</figure>

This is [Simpson's paradox](https://www.bellstatistics.com/glossary/simpsons-paradox). Note that both versions have exactly 1,000 visitors, so the check of trap 3 sees nothing wrong here.

A random division doesn't produce a mix this uneven. It happens when the division isn't random, when you compare personalized variants as if they were a test, or when the split was changed halfway while the audience was changing too.

Before you announce a winner, compare the versions for phones and computers, and for new and returning visitors. Drupal doesn't report test results per device, so use your [analytics tool](../experimentation/external-adapters.md) for that. Do it to find problems, not to look for a group in which your favorite does win: that's trap 2 again.

### A version that wins because it's new

- **Novelty:** returning visitors click on something because it's new. In week 1 it wins. By week 3 the effect is gone.
- **Primacy** is the reverse: regular visitors are slower at first, because the button they know has moved. A better design can start badly.

Run a test for at least two full weeks, so that every day of the week counts twice. A guide from [Improvado](https://improvado.io/blog/multivariate-testing) advises four weeks for a seasonal consumer business, and more time when the improvement shrinks by more than 30% between week 1 and week 3.

## Before you call it a winner

- [ ] The planned number of visitors and days is reached.
- [ ] There is no sample mismatch warning.
- [ ] The primary metric decided it, not another one.
- [ ] No guardrail got worse than its limit.
- [ ] It doesn't lose on phones, or among returning visitors.
- [ ] The improvement in the last week still resembles that in the first.
- [ ] It's large enough to matter to your organization, not only statistically significant.

A test without a winner is a result too. You know that this change isn't worth more of your time.

## Try it in Drupal

- [Read the result](../experimentation/analytics-and-mvt.md#read-the-result): what each status means.
- [Promote the winner](../experimentation/analytics-and-mvt.md#promote-the-winner): what Drupal checks before it drafts the change.
- [Troubleshooting](../help/troubleshooting.md): when the numbers look wrong.

**Next guide:** [Multivariate and advanced testing](advanced-testing.md)

## Further reading

- [How not to run an A/B test](https://www.evanmiller.org/how-not-to-run-an-ab-test.html), by Evan Miller: peeking explained.
- [Diagnosing sample ratio mismatch](https://exp-platform.com/Documents/2019_KDDFabijanGupchupFuptaOmhoverVermeerDmitriev.pdf): the research behind trap 3 (PDF).
- [Novelty, primacy and long-term effects](https://uxbri.org/uxdb/methods/novelty-primacy-and-long-term-effect-estimation-9c196757/): how to measure them.
