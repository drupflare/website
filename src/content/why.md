---
title: Why
headline: Why Drupflare
description: Up to 10,037x cheaper to run, 23.09x faster for faraway visitors and 99.99% less energy than a production deployment.
intro: >-
  A CMS site is usually a server that runs all day for visitors who come a few times an hour.
  Drupflare runs it only while someone asks for a page, from the Cloudflare location nearest to
  them. Everything below follows from that.
---

::::claim{emoji="💸" figure="10,037x" title="Cheaper to Run"}
A Drupflare site costs about **0.6 cents a month** in infrastructure. A VPS that answers visitors
from nearby needs a server in each of three regions, which is **$58.20 a month** per site. Run 1,000
sites and the bill is **$5.80** against **$58,200**. Pantheon Basic would charge $41,667 for the same
thousand, a :pitch[7,186x gap].

On your own Cloudflare account there is no per-site fee. The free plan carries **3.04 million views
a month**, and up to :pitch[13.3 million] with the R2 page mirror, shared across every site you run.

| 1,000 Sites, 10,000 Views Each | Per Month |
| ------------------------------ | --------- |
| Drupflare, your own account    | $5.80     |
| One small VPS per site         | $10,500   |
| Three-region VPS per site      | $58,200   |
| Pantheon Basic                 | $41,667   |

::::

::claim{emoji="🌍" figure="23.09x" title="Faster Anywhere on Earth"}
A VPS answers from one region. Drupflare answers from the Cloudflare location nearest each visitor.
Same continent: **6.35x faster**. Far side of the world: :pitch[23.09x].

| The Visitor is               | Faster by |
| ---------------------------- | --------- |
| in the VPS's own datacenter  | 1.50x     |
| on the same continent        | 6.35x     |
| one ocean away               | 11.32x    |
| on the far side of the world | 23.09x    |

::

::claim{emoji="📈" figure="12.25x" title="Steadier Under Load"}
On the same machine, a cached page's slowest 5% came back :pitch[12.25x faster] than nginx with
PHP-FPM, 4 ms against 49. With 32 visitors at once, Drupflare answered :pitch[3.59x as many requests
a second].
::

## ⚡ Why It Is Faster

Most hosting sends every visitor on a long trip to one server, which then asks a separate database
for the page. Drupflare removes both trips.

- **It answers next door.** The site runs in the Cloudflare location nearest each visitor, so the
  round trip that dominates a page load mostly disappears.
- **The database is inside the site.** SQLite sits in the same Durable Object as PHP. A query is a
  function call.
- **PHP starts in 5 ms.** The interpreter loads once and serves request after request.
- **Most visitors never reach PHP.** Published pages come straight from cache and refresh in the
  background when content changes.
- **It scales out on its own.** Sixteen read replicas serve :pitch[4.74x the traffic] of one copy.
  Nobody resizes a server.
- **Editors are fast too.** `/admin/content` answers in **5 ms**, where nginx with PHP-FPM took 71.

The result: a site that :pitch[behaves like a static one for visitors] and stays fully dynamic for
the people editing it.

::claim{emoji="🌱" figure="99.99%" title="Less Energy"}
A conventional host draws power all day whether anyone visits or not. A Drupflare site uses a
processor only while it answers a request, and holds no compute at all when nobody is there.

Against three regions with a high-availability pair in each: 390 kWh a year for the servers against
:pitch[under 0.1 kWh] for Drupflare at a million views a month. At 10,000 views a month the gap is
:pitch[742,503x]. Each site avoids about **150 kg of CO2e** and **1.9 kL of water** a year, and
across a thousand sites that is :pitch[701 kg of CO2] and :pitch[8,989 litres of water].
::

::claim{emoji="📱" figure="0" title="Requests on a Repeat View"}
Spool, a small service worker, keeps the pages a visitor has seen and answers their repeat views on
the device. A visit of 121 views reached the server :pitch[12 times instead of 122]. The reload and
the repeat visit after it reached it **0 times**. A page answered on the device arrived in
:pitch[1.8 ms] where the network took 41.9 ms, **23x sooner**.

Spool is on for every plan, free included, and no visitor ever costs the server more requests than
without it. The [energy report](https://docs.drupflare.com/impact/energy/views.html#what-spool-adds)
has the rows.
::

::claim{emoji="🧩" figure="$tested" title="Add-ons Tested"}
Drupal modules, WordPress plugins and Joomla extensions, each run on a real Drupflare site.
Webform, Paragraphs, Search API, Metatag, Pathauto, OpenID Connect, Redis and :pitch[over a hundred more
are verified one by one]. Code written for Drupal 7 to 10 runs through
[anachron](https://github.com/drupflare/anachron). The [fixtures page](/fixtures) lists every
add-on and how it was checked.

Existing sites move over with drangler, which surveys first and tells you what will break. Leaving
is just as easy: every site exports its own database.
::

::claim{emoji="🛠️" figure="0" title="Servers to Patch"}
No operating system, web server or PHP-FPM pool to keep current. Cloudflare runs the platform, and
:pitch[a site you are not using costs nothing to keep].
::

## 🏰 Your Own Servers, Too

Data-residency rules, a campus network or a contract that names the hardware?
[bastion](https://github.com/drupflare/bastion) runs :pitch[the same Drupflare release on your own
Linux servers] as one binary, with the TLS, per-tenant limits, storage, backups and metrics Cloudflare
would have provided. The [how-to guide](/how-to#on-your-own-servers) has the setup.

## 🧭 Beyond One CMS

The runtime is not tied to Drupal. WordPress and Joomla run on it and are being proven on the
[fixtures page](/fixtures). Custom Worker templates,
[nuxtpress](https://github.com/gmitch215/nuxtpress), [MyLoRA](https://github.com/gmitch215/MyLoRA)
and [smoke](https://github.com/earth-app/smoke) are next. Further out,
[gmux](https://github.com/gmitch215/gmux) puts a real Linux machine behind a site.

## 🔎 The Working

Every figure has its method in the [impact report](https://docs.drupflare.com/impact/index.html),
the [technical report](https://docs.drupflare.com/technical-report.html) and the
[README](https://github.com/drupflare/worker#readme).

:deploy-button
