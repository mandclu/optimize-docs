---
title: GeoIP
tags:
  - site-building
  - visitor_attributes
  - geoip
---

# GeoIP

**Status:** Available

Visitor Attributes GeoIP (`visitor_attributes_geoip`) finds a visitor's country in a database file on your own server. No request goes to an outside service. It fills three attributes: **Country**, and **Continent** and **EU visitor**, which follow from it.

!!! warning "A country is a guess"
    VPNs, company networks and mobile providers place visitors in other countries. Use the country to choose content, never to restrict access or to decide which law applies to someone.

If a CDN in front of your site already sends the visitor's country, you don't need a database: see [Use the country from a CDN](#use-the-country-from-a-cdn).

## Install

With the [`optimize_geo` recipe](recipes-and-installation.md#optimize_geo), or on its own:

```bash
composer require drupal/visitor_attributes_geoip
drush pm:install visitor_attributes_geoip
```

## Get a database

The module needs a file in MaxMind's format (`.mmdb`) with countries: a GeoLite2 or GeoIP2 **Country**, **City** or **Enterprise** database. A Country database is enough, and the smallest. It doesn't include one, and doesn't download or update it.

**GeoLite2** is free, with an account:

1. [Create a MaxMind account](https://www.maxmind.com/en/geolite2/signup) and generate a license key.
2. Read the [GeoLite2 license](https://www.maxmind.com/en/geolite2/eula). It covers attribution, and MaxMind requires you to [delete a database within 30 days of a newer release](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data/), so automatic updates aren't optional.
3. Install MaxMind's [`geoipupdate`](https://github.com/maxmind/geoipupdate) on the server.
4. Give it a configuration file that only its own user can read, such as `/etc/GeoIP.conf`:

    ```text
    AccountID 123456
    LicenseKey YOUR_LICENSE_KEY
    EditionIDs GeoLite2-Country
    DatabaseDirectory /var/lib/GeoIP
    ```

5. Run `geoipupdate`. The user that PHP runs as must be able to read the file.

The license key is a secret that only `geoipupdate` needs. Don't put it in Drupal.

[DB-IP's free "lite" databases](https://db-ip.com/db/lite.php) use the same format and work too. They have their own license.

### Where to put the file

Put it **outside the web root**, or in the private files directory. The module refuses a file inside the web root or in `public://`, where anyone could download it. A symbolic link doesn't get around that.

### Keep it up to date

Run `geoipupdate` from the server's cron, for example twice a week:

```text
30 4 * * 3,6 geoipupdate
```

The path stays the same, so nothing changes in Drupal. MaxMind describes this in [Updating databases](https://dev.maxmind.com/geoip/updating-databases/).

## Select the database in Drupal

1. Go to **Configuration > System > Visitor attributes** (`/admin/config/system/visitor-attributes`).
2. Under **Country**, choose the provider **MaxMind database (GeoLite2 or GeoIP2)**, and save.
3. Enter the **Database file**: a full path such as `/var/lib/GeoIP/GeoLite2-Country.mmdb`, or one such as `private://geoip/GeoLite2-Country.mmdb`. A relative path isn't accepted. Save again.

The form refuses a file that isn't a country database.

To use a different path on each environment, set it in `settings.php`:

```php
$config['visitor_attributes.settings']['geo']['configuration']['path'] = '/var/lib/GeoIP/GeoLite2-Country.mmdb';
```

## Check the status report

At `/admin/reports/status`, look for **Visitor Attributes GeoIP**:

| It says | Meaning |
| :--- | :--- |
| **Database file found** | Lookups work. |
| **Not set up** (warning) | No country provider is chosen. Choose this one, or uninstall the module. |
| **No usable database file** (warning) | The file is missing, can't be read, or isn't a country database. All countries are unknown. |
| **Not used** | Another provider is chosen, such as a CDN header. |
| **Demo mode: the demo locator is in use** (warning) | [Demo mode](#demo-mode) is on. Turn it off on a live site. |

## Use the country

Create a Context with the condition **Visitor: Country**, **Visitor: Continent** or **Visitor: EU visitor**, and choose it in a conditional container. See [Contexts and conditions](../authoring/contexts.md).

What to expect:

- **Consent comes first.** The country is looked up only for visitors who agreed. For the others it is unknown, so give every Condition Group a **Default**.
- **One lookup for each visitor.** The country is then kept in the visitor's cookie. It doesn't change when the visitor travels, until the cookie expires.
- **The IP address isn't stored.** It is read from the request, used for the lookup and forgotten.
- **Private and unknown addresses have no country.** On a local site every visitor is unknown, which is what demo mode is for.
- **Caching.** A page that uses the country isn't stored in Internal Page Cache. Dynamic Page Cache keeps one version for each country.
- **In the browser,** the country isn't available. At the edge, [a Cloudflare Worker](../edge-caching/portable-conditions.md#country-and-device) uses Cloudflare's own country, and only if the site needs no consent.

If the site is behind a proxy, tell Drupal so, with `$settings['reverse_proxy']` and `$settings['reverse_proxy_addresses']` in `settings.php`. Otherwise it looks up the proxy's address instead of the visitor's.

## Demo mode

Demo mode lets a link choose the country, without a database. Add this to `settings.php`, and run `drush cache:rebuild`:

```php
$settings['optimize_demo_mode'] = TRUE;
```

Then add a two-letter country code to the address of any page:

- `/?demo_country=FR`: a visitor from France.
- `/?demo_country=CA`: the same visitor, now from Canada.

The country is kept for the next pages, and another link replaces it. The visitor still has to give consent. Demo mode works with any provider, or none. The same setting also turns on the demo panel, if `optimize_demo_helper` is installed.

!!! danger "Not on a live site"
    In demo mode, any visitor can choose their country. The status report warns while it is on.

## Use the country from a CDN

Visitor Attributes can read the country from a request header, without this module. Under **Country**, choose the provider **CDN or edge proxy header**, then your CDN:

| CDN | Header |
| :--- | :--- |
| Cloudflare | `CF-IPCountry` |
| Fastly | `Client-Geo-Country` |
| Akamai | `X-Akamai-Edgescape` |
| Acquia | `X-Geo-Country` |

A visitor could send such a header too, so Drupal accepts it only from a proxy you trust. Set both `$settings['reverse_proxy'] = TRUE;` and `$settings['reverse_proxy_addresses']` in `settings.php`. And make sure that nobody can reach the web server without going through the CDN.
