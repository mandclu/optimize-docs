---
title: "ADR-011: Audiences as Yes or No Attributes"
tags:
  - adr
  - visitor_attributes
  - visitor_attributes_mautic
  - privacy
---

# ADR-011: Audiences as Yes or No Attributes

**Status:** Accepted

## Context

Marketing tools such as Mautic sort people into segments and tags, based on what they did. Editors want to use those in rules: show this banner to the segment "VIP customers".

Several things had to be settled:

- Which module should know about segments?
- What happens to saved rules when a site changes its marketing tool?
- A visitor can be in many segments at once. How does a page vary by them without a cached copy for each visitor?
- Where is the answer kept, and for how long?
- What does a rule see when the answer isn't known?

## Decision

1. **Audiences belong to `visitor_attributes`,** not to `canvas_conditional_container`. Block visibility, Contexts, tokens and ECA models can then use them, not only Canvas containers.
2. **The marketing tool is a plugin.** `visitor_attributes` defines the *audience provider*, and a site chooses one. A site builder gives each audience a name, such as `vip`, and a key that the provider understands, such as `segment:vip-customers`. Rules refer to the name.
3. **The Mautic provider is a project of its own,** `visitor_attributes_mautic`. Sites without Mautic don't install what it depends on.
4. **Each audience is one attribute with the answer yes or no,** such as `audience:vip`.
5. **It is looked up for each request, once for all audiences,** and never stored in the visitor's cookie.
6. **Three answers are kept apart:**

    | Value | Meaning |
    | :--- | :--- |
    | `yes` or `no` | The provider knows this visitor |
    | empty | Nothing to go on: the provider doesn't know the visitor yet, the lookup failed, or no provider is chosen |
    | `unknown` | The visitor hasn't agreed, or the site has no consent mode yet, so the provider wasn't asked |

### Alternatives considered

- **A Mautic rule built into the containers.** Segments would work only in Canvas, and a change of tool would break every rule.
- **One attribute with a list of segments.** A page would vary by every combination of segments, and Contexts would need new operators to look inside the list.
- **Keeping the answer in the visitor's cookie.** Segments change on the server, without the visitor doing anything. The cookie would be out of date, and each correction would send `Set-Cookie`, which stops caches from storing the page.
- **Treating "not known" as `no`.** A report or an ECA model couldn't tell a visitor who isn't a customer from one nobody could ask about.

## Consequences

- **Changing the tool keeps the rules.** A site selects another provider and gives each audience a new key. The attribute, and everything that uses it, stays.
- **Few cached copies.** An audience adds only its few possible values to the variations of a page. Combining audiences uses the AND, OR and "not" that rules already have.
- **Reading an audience never sets a cookie.**
- **A Default is always needed.** On a first visit the answer is empty, because Mautic doesn't know the visitor yet.
- **"Not in this audience" also matches visitors without an answer.** A rule with `not` passes for empty and `unknown`. To reach only known non-members, use the condition of the audience in a Context, with the value `no`.
- **Failures stay away from the visitor.** After a lookup that fails or is too slow, lookups pause for a minute, and nothing that identifies the visitor is recorded.
- **Drupal has to evaluate these rules.** Audiences aren't available in the browser or at the edge.
- **Never access control.** The cookie that identifies a visitor to Mautic, `mtc_id`, can be copied or guessed.

`visitor_attributes_mautic` also offers audiences directly in the rule of a container, without a Context. That choice, `mautic_segment`, refers to the same named audiences and follows the same rules.

See [Visitor Attributes and Mautic](../site-building/visitor-attributes-and-mautic.md) to set it up, [ADR-008](adr-008-mautic-async-lookup.md) for why a page never waits for Mautic, and [ADR-009](adr-009-mautic-audiences-dependency.md) for the modules it builds on.
