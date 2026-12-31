---
title: Analytics beacon
tags:
  - edge-caching
  - condition_analytics
  - security
---

# Analytics beacon

**Status:** Available, and off by default. The [`optimize_edge` recipe](../site-building/recipes-and-installation.md#optimize_edge) turns it on.

Drupal counts a variant when it builds the page. In [browser mode](portable-conditions.md#browser-mode), the browser chooses the variant, and Drupal can't know which. The beacon is a small request in which the browser reports it.

**It covers only Condition Groups that the browser evaluates.** A group evaluated by Drupal or by the Cloudflare Worker sends no beacon. If a cache answers such a page, that view isn't counted. Multivariate tests have beacons of their own, turned on by the same setting: see [Condition Analytics and MVT](../experimentation/analytics-and-mvt.md).

## Turn it on

At `/admin/config/services/condition-analytics`, check **Enable optional sendBeacon fallback for cached hits**. Or:

```bash
drush config:set condition_analytics.settings beacon_enabled true
```

Then **limit requests per IP address** at your CDN, firewall or web server, for these paths:

- `/condition-analytics/beacon`
- `/condition-analytics/mvt-beacon` and `/condition-analytics/mvt-conversion-beacon`, if you use multivariate tests
- the address of `beacon.php`, if you [use it](#the-fast-endpoint)

A few requests for each page view is generous. **This limit is required, not optional.** The endpoints are public, anyone can send the same beacon again, and Drupal can't limit it for each visitor because it stores no IP addresses.

## Two endpoints

| | Drupal route | `beacon.php` |
| :--- | :--- | :--- |
| Address | `/condition-analytics/beacon` | One you choose, such as `/condition-analytics/beacon-fast` |
| Starts Drupal | Yes | No |
| Needs | Nothing more | Redis, the PHP Redis extension, and web server configuration |
| Consent tools | Any that Visitor Attributes supports | Klaro only |
| When the queue is full | Answers 429 at 10,000 items (`beacon_queue_ceiling`) | Answers 429 at 10,000 items |
| Requests per minute | No limit of its own | 10,000 in total, 2,000 for each group |

Start with the Drupal route. Move to `beacon.php` if beacons keep too many PHP processes busy.

Either way, beacons wait in a queue, and cron adds them to the reports.

## What is checked

A beacon names the group, the variant, whether it was the Default, whether the visitor was held out of an experiment, and the rule that matched. The endpoint answers:

| Answer | When |
| :--- | :--- |
| **202** | Accepted. Also when it is deliberately not counted: a bot, or a visitor who hasn't agreed. |
| **400** | The data is malformed: an ID with other characters than letters, digits, `_`, `.` and `-` or longer than 64, a rule longer than 255 characters, or more than 4096 bytes in all |
| **403** | The signature is wrong, the group or variant doesn't exist on the site any more, or the beacon is off |
| **405** | The request isn't a POST |
| **429** | A limit is reached |

### The signature

Drupal signs each variant when it builds the page, and puts the result in the `data-ca-sig` attribute. It covers five fields:

1. the group's ID
2. the variant's ID
3. whether it is the Default
4. whether the visitor is held out
5. a SHA-256 hash of the matching rule

The signed text starts with the format, `ca-beacon/2`, and the kind of message. The signature is an HMAC-SHA256, shortened to 128 bits and written as 22 characters. Each kind of message has a key of its own, so a signature for one can't be used for another.

There is no date and nothing about the visitor in it, because the page is cached and the same for everyone. So the signature proves that the site showed this variant at some time. It doesn't prove that this visitor saw it just now. That is why Condition Analytics marks these counts as **unverified**: an experiment measured with them never promotes a winner until an administrator confirms.

### The key

The keys are derived from this setting in `settings.php`, or from the site's hash salt if you don't set it:

```php
$settings['condition_analytics_beacon_key'] = getenv('BEACON_KEY');
```

To change it, keep the old one valid while cached pages still carry its signatures:

1. Set the new key as above, and the old one as `$settings['condition_analytics_beacon_key_previous']`. If you had no key before, leave the second one out: the hash salt then counts as the previous key.
2. Run `drush cache:rebuild`. With `beacon.php`, also run `drush ca:sync-beacon-config`.
3. When the longest page cache lifetime has passed, remove the previous key and repeat step 2.

### Consent and privacy

- **The server decides about consent,** from the visitor's cookies. The script also checks before it sends, but what it says isn't trusted.
- **Without consent** nothing is counted, unless the site [counts without cookies](../privacy/consent-and-gdpr.md#counting-without-consent).
- **No IP address, browser details or visitor ID** is stored, in the queue, in Redis or in the reports. The limits count requests, not visitors. The logs of your web server are another matter.

## The fast endpoint

`beacon/beacon.php` in Condition Analytics handles a beacon without starting Drupal. It needs a Redis server and the PHP extension `redis` (phpredis).

!!! warning "Without Redis it drops beacons silently"
    If the extension is missing, or Redis can't be reached, `beacon.php` still answers **202**, and the beacon is lost. Nothing is logged. So a 202 doesn't prove that it works: check that the counts arrive in the reports, and monitor Redis.

1. **Have a private files directory,** set with `$settings['file_private_path']`. Drupal writes a configuration file for the script there: `condition_analytics/beacon_config.json`. It holds the signing key, so it must be outside the web root. `$settings['condition_analytics_beacon_config']` sets another path.

2. **Route an address to the script.** For Nginx, inside the `server` block and before `location /`:

    ```nginx
    location = /condition-analytics/beacon-fast {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME /var/www/html/web/modules/contrib/condition_analytics/beacon/beacon.php;
        fastcgi_param CONDITION_ANALYTICS_BEACON_CONFIG /var/www/private/condition_analytics/beacon_config.json;
        fastcgi_param CONDITION_ANALYTICS_REDIS_HOST redis.example.internal;
        fastcgi_pass unix:/run/php/php-fpm.sock;
    }
    ```

    Change the paths, the Redis host and the PHP socket to yours. This is an example for you to adapt. The module's guide has [the version for DDEV](https://git.drupalcode.org/project/condition_analytics/-/blob/1.0.x/docs/beacon-redis-setup.md).

3. **Tell Drupal where Redis is,** in `settings.php`, so that cron can collect the beacons:

    ```php
    $settings['condition_analytics_redis_host'] = 'redis.example.internal';
    ```

4. **Point the browser to the new address,** and write the configuration file:

    ```bash
    drush config:set condition_analytics.settings beacon_endpoint /condition-analytics/beacon-fast
    drush ca:sync-beacon-config
    ```

5. **Test it.** View a page with a browser-evaluated group, after you agree in the consent dialog. The network panel of the browser shows the beacon with a 202. Run `drush cron`, and check that the count in the reports went up.

| Setting | In the web server | In `settings.php` | Default |
| :--- | :--- | :--- | :--- |
| Configuration file | `CONDITION_ANALYTICS_BEACON_CONFIG` | `condition_analytics_beacon_config` | None for the script, which answers 403 without it |
| Redis host | `CONDITION_ANALYTICS_REDIS_HOST` | `condition_analytics_redis_host` | `127.0.0.1` |
| Redis port | `CONDITION_ANALYTICS_REDIS_PORT` | `condition_analytics_redis_port` | `6379` |
| Prefix for Redis keys | `CONDITION_ANALYTICS_REDIS_PREFIX` | `condition_analytics_redis_prefix` | None |

Both sides need the same values. Drupal updates the configuration file when the settings or the containers change. `drush ca:sync-beacon-config` writes it by hand, and `drush ca:drain-beacon` collects beacons without waiting for cron.

## Related pages

- [ADR-003: The hardened beacon](../decisions/adr-003-hardened-beacon-deferral.md) for the threats considered and the history
- [Condition Analytics and MVT](../experimentation/analytics-and-mvt.md)
