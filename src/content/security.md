---
title: Security
description: Your site runs sealed inside three layers of protection, with no server for an attacker to take over.
headline: No Server to Take Over
intro: >-
  A bug in your website's software can still affect your website, but there's no server behind it
  for an attacker to take over.
---

::claim{icon="i-lucide-layers" tone="orange" figure="3" title="Layers of Protection"}
Your site runs sealed inside three layers that keep it away from :pitch[files and networks it has no
business touching]. There's no server to log in to.
::

::claim{icon="i-lucide-shield-check" tone="blue" figure="12" title="Kinds of Attack Gone"}
We checked 24 well-known attacks. :pitch[Twelve have nothing to target] on Drupflare, four more are
boxed in, and eight work the way they would anywhere.
::

::claim{icon="i-lucide-clock" tone="green" figure="<24h" title="Platform Fixes"}
Cloudflare says it patches the engine your site runs on in :pitch[under 24 hours]. Website software
updates arrive with each Drupflare release.
::

::claim{icon="i-lucide-rotate-ccw" tone="orange" figure="30" title="Days of Undo"}
:pitch[Restore your site to any point in the past 30 days], and undo the restore if you picked the
wrong moment.
::

## :icon-tile{icon="i-lucide-ban" tone="blue"} What Attackers Can't Do

- **Take over a web server.** There isn't one to take over.
- **Open a command line.** There's no command line to open.
- **Break out into the computer underneath.** That computer belongs to Cloudflare, not your site.
- **Use add-ons you never needed.** Several common targets are left out entirely.

## :icon-tile{icon="i-lucide-lock" tone="green"} What Else We Lock Down

- **Your owner key can't be read from your database.** It isn't stored there.
- **Planted code gets caught** before it runs.
- **Owner actions leave a record** you can check.
- **Visitors never see each other's pages.**
- **Downloads are checked** against the official copies.

A few gaps remain, and we list every one in the
[security documentation](https://docs.drupflare.com/security/index.html), along with how each claim
was checked.

Found a problem? Report it privately through our
[security policy](https://github.com/drupflare/worker/security/policy).

:deploy-button
