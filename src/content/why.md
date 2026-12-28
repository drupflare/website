---
title: Why
headline: Why Drupflare
description: Up to 10,037x cheaper to run, 23.09x faster for faraway visitors and 99.99% less energy than a production deployment.
intro: >-
  Most sites are a server running all day for visitors who come a few times an hour. Drupflare runs
  yours only while someone asks for a page, from the Cloudflare location nearest them.
---

::::claim{emoji="💸" figure="10,037x" title="Cheaper to Run"}
About **0.6 cents a month** per site. A VPS that answers from nearby needs three regions, which is
**$58.20 a month** each. A thousand sites: **$5.80** against **$58,200**. Pantheon Basic would charge
$41,667, a :pitch[7,186x gap].

No per-site fee on your own Cloudflare account. The free plan carries **3.04 million views a
month**, and up to :pitch[13.3 million] with the R2 page mirror.

| 1,000 Sites, 10,000 Views Each | Per Month |
| ------------------------------ | --------- |
| Drupflare, your own account    | $5.80     |
| One small VPS per site         | $10,500   |
| Three-region VPS per site      | $58,200   |
| Pantheon Basic                 | $41,667   |

::::

::claim{emoji="🌍" figure="23.09x" title="Faster Anywhere on Earth"}
A VPS answers from one region. Drupflare answers from the location nearest each visitor.

| The Visitor is               | Faster by |
| ---------------------------- | --------- |
| in the VPS's own datacenter  | 1.50x     |
| on the same continent        | 6.35x     |
| one ocean away               | 11.32x    |
| on the far side of the world | 23.09x    |

::

::claim{emoji="📈" figure="12.25x" title="Steadier Under Load"}
A cached page's slowest 5% came back :pitch[12.25x faster] than nginx with PHP-FPM, 4 ms against 49.
With 32 visitors at once, :pitch[3.59x as many requests a second].
::

::claim{emoji="🧠" figure="3 GB" title="No RAM Tier to Buy"}
A Worker holds 128 MB. Keel, the paged interpreter, caps PHP's memory at :pitch[3 GB] on the same isolate,
free plan included. Big pages page through storage. **Nothing to size, nothing to upgrade.**
::

## ⚡ Why It Is Faster

- **It answers next door.** The site runs where the visitor is.
- **The database is inside the site.** A query is a function call.
- **Most visitors never reach PHP.** Published pages come straight from cache.
- **It scales out on its own.** Sixteen read replicas serve :pitch[4.74x the traffic] of one.
- **Editors are fast too.** `/admin/content` answers in **5 ms**, where nginx with PHP-FPM took 71.

A site that :pitch[behaves like a static one for visitors] and stays fully dynamic for editors.

::claim{emoji="🌱" figure="99.99%" title="Less Energy"}
A conventional host draws power all day. A Drupflare site uses a processor only while it answers a
request.

For peak-sized servers across three regions: 390 kWh a year against :pitch[under 0.1 kWh] at a million
views a month. At 10,000 views the gap is :pitch[742,503x]. A thousand sites avoid
:pitch[701 kg of CO2] and :pitch[8,989 litres of water] a year.
::

::claim{emoji="📱" figure="0" title="Requests on a Repeat View"}
Spool keeps the pages a visitor has seen and answers repeat views on the device. A 121-view visit
reached the server :pitch[12 times instead of 122]. The repeat visit reached it **0 times**. A page
answered on the device arrived in :pitch[1.8 ms] against 41.9 ms, **23x sooner**.

On for every plan, free included. The [energy
report](https://docs.drupflare.com/impact/energy/views.html#what-spool-adds) has the rows.
::

::claim{emoji="🧩" figure="$tested" title="Add-ons Tested"}
Drupal modules, WordPress plugins and Joomla extensions, each run on a real Drupflare site. Over a
hundred are :pitch[verified one by one], from Webform and Paragraphs to Search API and Redis. Drupal
7 to 10 code runs through [anachron](https://github.com/drupflare/anachron). The
[fixtures page](/fixtures) lists every one.

drangler surveys your site first and tells you what will break. Leaving is as easy: every site
exports its own database.
::

::claim{emoji="🛠️" figure="0" title="Servers to Patch"}
No operating system, web server or PHP-FPM pool. :pitch[A site you are not using costs nothing to
keep.]
::

## 🏰 Your Own Servers, Too

[bastion](https://github.com/drupflare/bastion) runs :pitch[the same release on your own Linux
servers] as one binary, with the TLS, backups and metrics Cloudflare would have provided. The
[how-to guide](/how-to#on-your-own-servers) has the setup.

## 🧭 Beyond One CMS

WordPress and Joomla run on the same runtime and are being proven on the
[fixtures page](/fixtures). Custom Worker templates, [nuxtpress](https://github.com/gmitch215/nuxtpress),
[MyLoRA](https://github.com/gmitch215/MyLoRA) and [smoke](https://github.com/earth-app/smoke) are next.
[gmux](https://github.com/gmitch215/gmux) puts a real Linux machine behind a site.

## 🔎 The Working

Every figure has its method in the [impact report](https://docs.drupflare.com/impact/index.html),
the [technical report](https://docs.drupflare.com/technical-report.html) and the
[README](https://github.com/drupflare/worker#readme).

:deploy-button
