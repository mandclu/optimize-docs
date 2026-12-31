---
title: Planning a personalization campaign
tags:
  - learn
  - authoring
---

# Planning a personalization campaign

*For marketers and content editors who are preparing a first campaign, and for the site builders who help them.*

## Personalization or experiment?

The two are often mixed up, but they answer different questions.

**Personalization** acts on what you *assume* about an audience. You show a "Spring planting days" banner to visitors who arrive with `?utm_campaign=spring`, or a member prompt to returning supporters.

**An experiment** finds out whether an assumption is true. It divides *similar* visitors at random over two versions, so that the version is the only difference between the groups.

!!! warning "A better conversion rate doesn't prove that the banner worked"
    Suppose the spring banner converts at 6%, and the Default at 2%. The visitors who saw the banner had already clicked an email about spring. They were more interested before they saw anything. This is called **selection bias**, and no report can correct for it.

Strong programs use both. Personalization gives each audience something relevant, and an experiment checks that it beats the general version. [Multivariate and advanced testing](advanced-testing.md#testing-inside-a-personalized-audience) shows how to combine them.

Personalization also isn't *customization*, where visitors change the site themselves, for example by choosing a language or saving favorites. The Nielsen Norman Group [compares the two](https://www.nngroup.com/articles/customization-personalization/).

## Choose your signals

Begin with what a visit itself tells you. These signals are built in:

| Signal | What it tells you | What to do with it |
| :--- | :--- | :--- |
| **Campaign** (UTM source, medium and name) | Which link brought the visitor, the first time and most recently | Keep showing the campaign's banner after the visitor clicks on to pages without the campaign in the address |
| **Landing section and referrer** | Where on the site they arrived, and whether from search, a social network or another site | Match the follow-up to the program they entered through |
| **Returning visitor** | Their first visit was more than 30 minutes ago | Replace the "Who we are" introduction with something to do |
| **Country and device** | Where they are, and whether they use a phone | Show regional events, or a shorter page on phones |
| **Your own parameters** | A value you put in a link, such as a partner code | Recognize partners, or customers you wrote to |

Returning visitors are often worth a version of their own. A [Contentsquare article](https://contentsquare.com/blog/best-website-experimentation-tools/) cites the company's own benchmark: 2.9% of repeat visitors convert, and 1.7% of new ones (as of December 2026). Your numbers will differ.

Without consent, Drupal can use only what this one request shows, such as the campaign in the address and the device, and forgets it afterwards. Everything else needs the visitor's consent. [Visitor Attributes](../site-building/visitor-attributes-and-mautic.md#attributes) lists the exact values, and [Contexts and conditions](../authoring/contexts.md#worked-examples) shows how to make an audience of each.

### Behavior over several visits

The next step is what people did over time: registered for a webinar, read several articles on a topic, or reached a lead score. That takes a marketing automation tool. Drupal Optimize works with Mautic, which is open source. Three things to know when you plan:

- **You target a Drupal audience, not a Mautic segment.** An audience called "VIP" can be fed by a Mautic segment today and by something else later, without changes to your pages.
- **A slow Mautic doesn't slow down your site.** Drupal uses what it already knows. If it knows nothing yet, the visitor sees the Default.
- **It isn't instant.** Mautic recalculates its segments on a schedule. Plan for journeys over several visits, not for a change in the middle of one.

See [Mautic](../site-building/visitor-attributes-and-mautic.md#mautic) for the setup and the delays.

## Design the variants

In Canvas you put the versions in a **Condition Group**, one Conditional container for each audience. Visitors see the *first* one that matches. That saves you from writing rules that exclude each other. Put the most specific audience on top:

1. Existing members
2. Spring campaign visitors
3. **Default**: everyone else

A member who clicks the spring link sees the members' version. If that's not what you want, change the order.

Agree on who does what, too. Site builders create the audiences. Editors choose them by name, and don't need permission to change them. The editor writes out each rule as a sentence, and warns about a variant that can never show.

### Beware of the variant trap

Every variant has to be written, translated, reviewed and kept up to date. Four audiences on ten pages in two languages are eighty versions. Teams that start with a large plan often can't keep it up, and visitors then meet last year's banner.

Start small: two to four clearly different variants, on two or three pages that matter.

## Before you publish

- [ ] **The values are allowed.** Every campaign that a rule uses is on the list at **Configuration > System > Visitor attributes**. Others are recorded as `other`, and the rule never matches.
- [ ] **You tested three visitors,** each in a private window: one who declines consent, one who agrees and arrives with the campaign, and one who agrees and arrives with a campaign that isn't on the list.
- [ ] **The stack is short:** two to four variants and a Default.
- [ ] **The Default is good.** It isn't the leftover. Visitors who decline, and most first-time visitors, see it. [Mida, a testing vendor](https://www.mida.so/blog/ab-testing-gdpr-privacy), estimates that a site that asks for consent can test on 50 to 70% of its visitors (as of December 2026). The others get your Default.
- [ ] **No visitor rules in the header or footer,** where they [slow down every page](how-personalization-works.md#why-caching-matters).
- [ ] **You read the badges and warnings** that the editor shows on each rule.

## After you publish

Look at the reports within a few days. The first number to check is how often the **Default** was shown.

A narrow audience makes that number high, and that's fine. But if nearly everyone sees the Default (say, more than 95%) and you expected otherwise, look for:

- a rule that is narrower than you thought;
- a campaign value that is misspelled, or missing from the list;
- a consent dialog that visitors don't find.

Then ask whether the campaign earned its keep. If the answer matters, test it.

## Try it in Drupal

- [Contexts and conditions](../authoring/contexts.md): create the audiences.
- [Personalize a Canvas page](../authoring/canvas-personalization.md): build the variants.
- [Read the reports](../experimentation/analytics-and-mvt.md#read-the-reports): see what was shown.
- [Use cases](../use-cases/index.md): ideas, each with a demo page.

**Next guide:** [A/B testing basics](ab-testing-basics.md)

## Further reading

- [Nielsen Norman Group: personalization](https://www.nngroup.com/articles/personalization/) and [overpersonalization](https://www.nngroup.com/articles/overpersonalization/): how to avoid too many audiences, and showing people only more of the same.
- [Google's Campaign URL Builder](https://ga-dev-tools.google/campaign-url-builder/): make campaign links that are always spelled the same way.
