---
title: Conversions with ECA
tags:
  - experimentation
  - visitor_attributes_eca
  - eca
---

# Conversions with ECA

**Status:** Available. Commerce orders: Experimental, see [what was tested](#what-was-tested).

Visitor Attributes ECA (`visitor_attributes_eca`) is a submodule of Visitor Attributes. It does two separate things:

- **It counts conversions** for the variants a visitor saw. This works as soon as the module is installed, without a model.
- **It gives [ECA](https://www.drupal.org/project/eca) conditions and actions** for visitor attributes, so a model can copy a visitor's campaign onto a new account, a submission or an order.

```bash
composer require drupal/eca:^3.1.8
drush pm:install visitor_attributes_eca
```

The Optimize recipe installs it.

## What counts as a conversion

| Conversion | Counted when | Type in the reports |
| :--- | :--- | :--- |
| Webform submission | It is first saved | `webform_submission` |
| User registration | The account is created | `user` |
| Commerce order | It is placed, not when the cart is created | `commerce_order` |

It counts for every variant that the visitor saw, and only with their consent. For a visitor in an A/B test, only the first conversion of each type counts. The numbers are in the [Condition Analytics reports](analytics-and-mvt.md#read-the-reports).

Things to know:

- **All forms count.** There is no setting to count only one form. A contact form and a quote request are both `webform_submission`.
- **A saved draft counts** as the submission it starts, because that is when it is first saved.
- **Core contact forms don't count.** Drupal never saves their messages. Use Webform.
- **What staff enter for someone else doesn't count.** When a logged-in person creates an account, or places an order that isn't their own, nothing is recorded: their cookies don't say what the customer saw. Staff who buy something for themselves count as customers. Test registration in a private window.
- **Two cases can't be recognized.** Staff who place an order without logging in, or while masquerading as the customer, are counted as the customer.

!!! note "Before Condition Analytics 1.0.0-beta6 and Visitor Attributes 1.0.0-beta6"
    The variants, campaign and analytics IDs of the staff member were recorded instead. What is already recorded doesn't change.

## Keep the variants with the lead

The variants a visitor saw can also be stored with the submission, account or order, as JSON.

- **Webform:** add a hidden element with the key `seen_variants`. It is filled in when the submission is saved.
- **Users and orders:** add a plain text field of the kind **Long text** (`string_long`), with the machine name `field_seen_variants`. To use another field, set its name in `visitor_attributes_eca.settings`, key `seen_variants_field`.

Without the field, the conversion is still counted. The value isn't shown to visitors unless you add the field to a page.

The token `[visitor:seen_variants]` gives the same JSON, for example in an email handler. Don't use it as the default value of a form element: the page may come from a cache.

## Copy the campaign onto a new account

The [Visitor Attributes ECA Example](https://www.drupal.org/project/visitor_attributes_eca_example) recipe has a complete model. It copies the first campaign, the landing section and the country onto a new user account:

```bash
composer require 'drupal/visitor_attributes_eca_example:^1.0@beta'
drush recipe ../recipes/visitor_attributes_eca_example
```

It adds three fields to user accounts and one model, **Visitor attributes: lead attribution at registration**, at **Configuration > Workflow > ECA**. The fields aren't on any form or page.

When an account is about to be saved, the model checks that:

1. **the account is new**, because the event also fires for every later change;
2. **the request is the registration page**, so an account made by an administrator or an import doesn't get someone else's campaign;
3. **the attribute is not withheld**, so that `unknown` isn't stored for a visitor without consent;
4. **the field is empty**.

Then it reads the attribute into a token and sets the field.

### Build your own

These are in ECA's lists once the submodule is installed:

| Plugin | Type | Use |
| :--- | :--- | :--- |
| **Visitor: compare attribute** | Condition | Compare a value, with ECA's operators |
| **Visitor: attribute is one of** | Condition | Compare with a list |
| **Visitor: attribute is not withheld** | Condition | Check consent before you store something |
| **Visitor: get attribute** | Action | Put the raw value in a token |
| **Visitor: set attribute** | Action | Set a site parameter, such as `converted`, that conditions can use later |
| **Visitor: clear attributes** | Action | Forget what is stored about the visitor |

Use **Visitor: get attribute** when you store a value. A `[visitor:…]` token inside other text is escaped for HTML: `Q4 & sale` becomes `Q4 &amp; sale`.

**For a Webform submission**, the values aren't entity fields. A separate project, [ECA Webform](https://www.drupal.org/project/eca_webform), can set them. Check that its release supports your version of ECA.

**For an order**, copy the values while the customer is still in checkout. A message from the payment provider doesn't come from the customer's browser, so it carries no cookie: a model that runs then finds nothing. For the same reason, an order that is placed by such a message isn't counted as a conversion, also when the customer returns to the site later.

!!! warning "Never grant anything because of an attribute"
    Anyone can put `?utm_campaign=partner` in an address. Don't use these conditions to give a role, a discount or access.

## What was tested

- **Webform submissions and user registrations** have automated tests with the real modules.
- **Commerce orders** were tested with a real Commerce 3 checkout, by guests (also when Commerce assigns the order to an account), logged-in customers and staff: a product in the cart doesn't count, and a placed order counts once. With an off-site payment, the order counts when the customer returns to the site and pays, but not when the provider's message arrives first. The automated tests use a stand-in for the order.
- **ECA Webform and Commerce models** are described from how those modules work. The example recipe covers user accounts only.
