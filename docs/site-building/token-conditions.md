---
title: Token conditions
tags:
  - site-building
  - token_conditions
  - context
---

# Token conditions

**Status:** Experimental. The [Token Conditions](https://www.drupal.org/project/token_conditions) module has only a development version for Drupal 11.

Token Conditions (`token_conditions`) adds one condition, **Token Matcher**. It compares any [token](https://www.drupal.org/docs/8/core/modules/token) with a value: a field of the page, a property of the user, the site name. Use it when no other condition reads what you need. No Optimize recipe installs it.

For facts about the visitor, use the **Visitor: …** conditions instead. They are simpler, and they can be cached better and evaluated at the edge.

## Install

```bash
composer require 'drupal/token_conditions:^2.0@dev'
drush pm:install token_conditions
```

A development version can change at any time. Commit `composer.lock`, and test after each update.

The [Token](https://www.drupal.org/project/token) module is optional. With it, there are more tokens, and the form has a link to browse them.

## Example: articles with a certain topic

This shows a container only on pages whose **Topic** field says "Sustainability". The field here is a taxonomy reference with the machine name `field_topic`.

1. At **Structure > Context** (`/admin/structure/context`), create the Context **Sustainability pages**. This needs Context UI: see [Contexts and conditions](../authoring/contexts.md).
2. Add the condition **Token Matcher**.
3. In **Source value**, enter `[node:field_topic:entity:name]`. This token needs the Token module.
4. In **Expected value**, enter `Sustainability`.
5. Under the node setting, leave **Node from URL** selected.
6. Save the Context, and choose it in a conditional container.

## The settings

| Setting | What it does |
| :--- | :--- |
| **Source value** | The token, or text with several tokens, to check |
| **Expected value** | What it must be. This can contain tokens too. |
| **Use regex match** | Treats **Expected value** as a regular expression, with delimiters: `/^News/i` |
| **Check if value is empty** | Passes when the source is empty, in place of comparing. The value `0` counts as empty. |
| **Negate the condition** | Reverses the result |

Under these, you choose where the node, the taxonomy term and the user come from. The node and the term come from the page's address by default. The user has no default: choose the current user if you use `[user:…]` tokens. Tokens such as `[current-user:…]` and `[site:…]` don't need this.

Details that matter:

- **The whole value must be equal,** including upper and lower case. For "contains" or "starts with", use a regular expression.
- **A token without a value counts as empty.** That includes a misspelled token, and a node token on a page that isn't a node. So "is empty" also passes on every page that has no such field.
- **Tokens inside a regular expression** are matched as plain text.

## Caching

The page varies by what the token depends on, and that decides the cost:

| Token | Effect |
| :--- | :--- |
| `[node:…]`, `[term:…]` | Little. The page is rebuilt when the content changes. |
| `[site:…]` | Little. |
| `[current-user:…]` | The page varies for each user, so Dynamic Page Cache doesn't store it. |
| `[current-date:…]`, `[random:…]` | The page isn't cached at all. |

For dates and roles, prefer the conditions made for them, such as **User Role**.

## Limits

- **Drupal evaluates it, always.** A container with this condition has the badge **Server-only**, and can't be evaluated in the browser or at the edge.
- **The Canvas editor** always shows the content of a container, whatever its rules. Check the result on the published page.
- **Not for access control.** The condition chooses what to show. It doesn't protect anything.
