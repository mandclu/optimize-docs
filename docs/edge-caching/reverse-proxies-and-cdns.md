---
title: Reverse proxies, Varnish and CDNs
tags:
  - edge-caching
  - varnish
  - cloudflare
  - fastly
---

# Reverse proxies, Varnish and CDNs

This page is for sites with a shared cache in front of Drupal: Varnish, Nginx, Cloudflare, Fastly or another CDN. Set up wrongly, such a cache can show one visitor's content to another. Drupal tells the cache what it may store, so the main task is to make sure the cache listens.

## The rules

1. **Never store a response with `Cache-Control: private`, `no-cache` or `no-store`.** Drupal sends this for every page that depends on the visitor.
2. **Never store a response with `Set-Cookie`.**
3. **Never set a fixed cache time that overrides Drupal's headers.** Options such as "cache everything" or "ignore cache-control" do that.
4. **Send logged-in users straight to Drupal.** They have a cookie whose name starts with `SESS` or `SSESS`.
5. **Let the visitor's cookies reach Drupal** when the cache has no copy. Otherwise Drupal sees a visitor without consent or attributes.
6. **Never store a POST request,** and let these paths through: `/visitor-attributes/*`, `/condition-analytics/*` and, with Mautic, `/visitor-attributes-mautic/*`.
7. **Keep the query string,** including `utm_*`, in the request to Drupal and in the cache key. Some CDNs remove it. Drupal can't see a campaign that was removed.

## What Drupal sends

| Page | `Cache-Control` | May be stored |
| :--- | :--- | :--- |
| For anonymous visitors, the same for all | `max-age=N, public` | Yes, for N seconds |
| Uses a visitor attribute, or depends on consent | `must-revalidate, no-cache, private` | No |
| Sets a visitor cookie | `must-revalidate, no-cache, private`, with `Set-Cookie` | No |
| For a logged-in user | `must-revalidate, no-cache, private` | No |

N is **Browser and proxy cache maximum age** at `/admin/config/development/performance`.

!!! important "It is 0 on a new site"
    With **no caching** selected there, Drupal marks every page as not cacheable, and **no proxy or CDN that follows these rules stores anything**. Choose a time first. Don't work around it by forcing a time in the CDN.

Two consequences for personalized sites:

- **One visitor rule in the header or footer makes every page private.** Keep visitor rules out of the parts that all pages share. Or evaluate them [in the browser or a Cloudflare Worker](portable-conditions.md).
- **A stored page doesn't reach Drupal.** Drupal can't count what it shows. The [beacon](beacon-architecture.md) covers this only for groups evaluated in the browser. The campaign in the address isn't lost: with consent, a script on the page reports it to Drupal.

A stored page also stays the same until its time is up, even after you edit it. Use a short time, or a module such as [Purge](https://www.drupal.org/project/purge) that tells the cache about changes.

## Tell Drupal about the proxy

In `settings.php`, so that Drupal sees the visitor's address and not the proxy's. It matters for [countries](../site-building/geoip.md).

```php
$settings['reverse_proxy'] = TRUE;
$settings['reverse_proxy_addresses'] = ['192.0.2.10'];
```

Allow requests to the web server only from the proxy. Otherwise a visitor can go around it and send headers that only the proxy should send.

## Cookies

Most caches treat a request with a cookie as personal. Almost every visitor has some cookie, from Klaro or an analytics tool, so with that rule nothing comes from the cache. The solution is a list of cookies that matter to Drupal. The cache ignores the others, and doesn't let any of them split its copies.

These cookies must reach Drupal. Leave out those of features you don't use.

| Cookie | Used for |
| :--- | :--- |
| `SESS…`, `SSESS…` | Logged-in users. Don't use the cache at all. |
| `klaro` | Consent |
| `visitor_attributes` | Visitor attributes, and variants seen |
| `visitor` | Rules in the browser or at the edge |
| `ca_ab`, `ca_mvt` | A/B and multivariate tests |
| `ca_seen`, `ca_seen_edge` | Variants seen, in [other recording modes](../experimentation/choosing-attribution.md) |
| `ca_gb_id`, `ca_ph_id`, `ca_ga4_bridge` | GrowthBook, PostHog and Google Analytics 4 |
| `mtc_id`, `mtc_sid`, `mautic_session_id` | Mautic |

Add the cookies of site parameters that you defined in Visitor Attributes, and any new name if you renamed the first or third in the table.

On hosts that remove unknown cookies, such as Pantheon, a cookie needs a name the host lets through. See the [README of Visitor Attributes](https://git.drupalcode.org/project/visitor_attributes/-/blob/1.0.x/README.md).

## Varnish

[Varnish's built-in rules](https://www.varnish.org/docs/users-guide/vcl-built-in-code.html) already refuse to store `private`, `no-cache`, `no-store` and `Set-Cookie`. They also skip the cache for every request with a cookie. This example keeps the first part and replaces the second with the list of cookies.

```vcl
vcl 4.1;

backend default {
  .host = "127.0.0.1";
  .port = "8080";
}

sub vcl_recv {
  # Set below. Never accept it from a visitor.
  unset req.http.X-Drupal-Cookie;

  if (req.method != "GET" && req.method != "HEAD") {
    return (pass);
  }

  # Logged-in users go straight to Drupal, with all their cookies.
  if (req.http.Cookie ~ "(^|;\s*)S?SESS[0-9a-f]+=") {
    return (pass);
  }

  # Anonymous visitors: keep the cookies that Drupal reads, drop the others,
  # and look the page up without any cookie.
  if (req.http.Cookie) {
    set req.http.X-Drupal-Cookie = ";" + req.http.Cookie;
    set req.http.X-Drupal-Cookie = regsuball(req.http.X-Drupal-Cookie, ";\s+", ";");
    set req.http.X-Drupal-Cookie = regsuball(req.http.X-Drupal-Cookie, ";(klaro|visitor_attributes|visitor|ca_ab|ca_mvt|ca_seen|ca_seen_edge|ca_gb_id|ca_ph_id|ca_ga4_bridge|mtc_id|mtc_sid|mautic_session_id)=", "; \1=");
    set req.http.X-Drupal-Cookie = regsuball(req.http.X-Drupal-Cookie, ";[^ ][^;]*", "");
    set req.http.X-Drupal-Cookie = regsub(req.http.X-Drupal-Cookie, "^[;\s]+", "");
    unset req.http.Cookie;
    if (req.http.X-Drupal-Cookie == "") {
      unset req.http.X-Drupal-Cookie;
    }
  }
}

sub vcl_backend_fetch {
  # Drupal still gets the visitor's consent choice and attributes.
  if (bereq.http.X-Drupal-Cookie) {
    set bereq.http.Cookie = bereq.http.X-Drupal-Cookie;
    unset bereq.http.X-Drupal-Cookie;
  }
}

sub vcl_backend_response {
  # A page that Drupal marks public is the same for every anonymous visitor,
  # so don't let "Vary: Cookie" get in the way of sharing it.
  if (beresp.http.Cache-Control ~ "(?i)public" && beresp.http.Vary ~ "(?i)cookie") {
    set beresp.http.X-Vary-Cookie = "1";
    set beresp.http.Vary = regsub(beresp.http.Vary, "(?i)(^|,\s*)cookie\s*(?=,|$)", "");
    set beresp.http.Vary = regsub(beresp.http.Vary, "^\s*,\s*", "");
    if (beresp.http.Vary == "") {
      unset beresp.http.Vary;
    }
  }
  # Don't return here. Varnish's built-in rules run next, and they refuse to
  # store a response with Set-Cookie, private, no-cache or no-store.
}

sub vcl_deliver {
  # Browsers and other caches still need to see "Vary: Cookie".
  if (resp.http.X-Vary-Cookie) {
    unset resp.http.X-Vary-Cookie;
    if (resp.http.Vary) {
      set resp.http.Vary = resp.http.Vary + ", Cookie";
    }
    else {
      set resp.http.Vary = "Cookie";
    }
  }
  if (obj.hits > 0) {
    set resp.http.X-Cache = "HIT";
  }
  else {
    set resp.http.X-Cache = "MISS";
  }
}
```

!!! note "How this was tested"
    With Varnish 9.1 in front of a small test server that sends the same headers as Drupal, not in front of a Drupal site. Two visitors with different cookies shared one copy of a public page. Private pages, pages with `Set-Cookie` and requests with a session cookie weren't stored, and Drupal's cookies arrived. Try it with your own site and add what else you need, such as clearing the cache when content changes.

Why it removes `Vary: Cookie`: Drupal adds this header to public pages, and with it Varnish would keep a copy for each set of cookies. That is safe to skip here only because logged-in users never get as far as the cache, and Drupal marks everything that depends on the visitor as private. **Don't remove the header without the session rule.**

If you already have a VCL, look for these mistakes:

- `unset beresp.http.Set-Cookie`, or a fixed `beresp.ttl`, for all pages
- `unset req.http.Cookie` for all anonymous visitors, without passing the cookies on to Drupal
- a `return (deliver)` in `vcl_backend_response`, which skips the built-in checks

## Cloudflare

By default Cloudflare [doesn't store HTML](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), only files such as images and scripts. That is always safe for a personalized site.

To store Drupal's public pages, use [Cache Rules](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/). *This is an untested example:*

1. A rule for all pages: **Eligible for cache**, with the edge time **Use cache-control header if present, bypass cache if not**.
2. A rule after it, for requests whose **Cookie** contains `SESS`: **Bypass cache**. This one is essential. Cloudflare [ignores `Vary: Cookie`](https://developers.cloudflare.com/cache/concepts/cache-control/) by default, so without it a logged-in user gets the anonymous page.

Never choose **Ignore cache-control header and use this TTL** for pages. It stores private pages too.

!!! warning "Not together with the Worker"
    If you use the [Cloudflare Worker](portable-conditions.md#edge-mode) of Portable Conditions, don't add the first rule. The Worker does its own caching.

### CDN-Cache-Control

[`CDN-Cache-Control`](https://developers.cloudflare.com/cache/concepts/cdn-cache-control/) is a header for CDNs only. Cloudflare follows it **instead of** `Cache-Control`. You can use it to store a page longer at the CDN than in browsers. It also means that a page with both `Cache-Control: private` and `CDN-Cache-Control: max-age=3600` may be stored for everyone.

Drupal sends this header in one case only: to a trusted Cloudflare Worker, in edge mode. If you add it yourself, follow the [advice below](#add-a-header-for-the-cdn).

Cloudflare also passes the header on to other CDNs. `Cloudflare-CDN-Cache-Control` is for Cloudflare alone.

## Fastly

Fastly's standard configuration [doesn't store](https://www.fastly.com/documentation/guides/concepts/cache/cache-freshness/) responses with `Cache-Control: private` or `Set-Cookie`. Keep that if you use your own VCL. Also:

- **Skip the cache for logged-in users.** *Untested example,* for `vcl_recv`:

    ```vcl
    if (req.http.Cookie ~ "S?SESS[0-9a-f]+=") {
      return(pass);
    }
    ```

- **Expect few hits at first.** Fastly follows `Vary: Cookie`, so it stores a copy for each set of cookies. Once the rule above works, you can stop Drupal from sending that header with `$settings['omit_vary_cookie'] = TRUE;`. Without the rule, that would show anonymous pages to logged-in users.

### Surrogate-Control

[`Surrogate-Control`](https://www.fastly.com/documentation/reference/http/http-headers/Surrogate-Control/) is Fastly's own header for the time at the CDN. Fastly prefers its time to the one in `Cache-Control`, and removes the header before the page goes to the visitor.

Drupal doesn't send it for normal pages, only `no-store` with BigPipe. Cloudflare reads it too: if it is there, Cloudflare ignores `Cache-Control`.

## Add a header for the CDN

You may want the CDN to keep pages longer than browsers do. Add `Surrogate-Control` or `CDN-Cache-Control` **only to responses that are public and set no cookie.**

Do it in the web server, not in a Drupal module. Visitor Attributes adds its cookie at the very end, after most of Drupal has finished with the response, so a module can add the header to a page that then turns out to be private.

For Nginx, in the `http` block:

```nginx
map "$upstream_http_set_cookie|$upstream_http_cache_control" $cdn_ttl {
    default              "";
    "~^\|.*\bpublic\b"   "max-age=3600";
}
```

And in the `location` that runs PHP:

```nginx
add_header Surrogate-Control $cdn_ttl;
```

Nginx leaves the header out when the value is empty. For Cloudflare, use `CDN-Cache-Control` as the name. This was tested with Nginx in front of the same small test server as above, not with Fastly or Cloudflare. If that `location` has no `add_header` yet, those of the `server` block stop applying there: repeat them.

## Check your setup

Use a page with a visitor rule and one without, in private windows or with `curl`:

```bash
curl -sI https://www.example.com/ | grep -i -E 'cache|vary|set-cookie|age'
```

- [ ] A page without visitor rules is `public`, and the second request comes from the cache. The header is `X-Cache` in the Varnish example, `cf-cache-status` at Cloudflare and `X-Cache` at Fastly.
- [ ] A page with a visitor rule is `private`, and never comes from the cache.
- [ ] Two browsers, one that agreed and arrived through a campaign and one that didn't, each see their own version.
- [ ] A logged-in user sees the toolbar on a page that is in the cache for others.
- [ ] After you withdraw consent, the page changes back.
