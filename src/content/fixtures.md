---
title: Fixtures
description: Every add-on and production codebase Drupflare is tested against, with the result of each.
headline: Tested Against Real Sites
intro: >-
  Every add-on and codebase on this page runs on a real Drupflare site. Nothing is marked from
  reading source.
---

## 🔬 Add-ons

A Drupal module, a WordPress plugin or a Joomla extension. :pitch[Verified] means a test enabled it
on a real site and checked that it ran: something it owns where it has one (a field type, a route, a
form), otherwise a clean enable and a rendered site. **Tested** means it ran inside a codebase.
**Untested** means no run yet.

Code written for Drupal 7 to 10 runs through anachron and carries the Anachron tag. Every add-on
links to its home: drupal.org, wordpress.org, the Joomla Extensions Directory, GitHub or Packagist.

## 🏗️ Codebases

Each codebase is :pitch[pinned to an exact commit] and scored on thirteen capabilities: install,
container build, anonymous and logged-in pages, content edits, forms, files, queues and cron,
outbound HTTP, updates, cache rebuilds, config import and its own add-on workflow. A failure comes
with its reason. WordPress and Joomla codebases are scored on the rows their CMS has.

- **Certified**: three deployed runs in a row passed everything.
- **Deployed**: everything passed on a Worker on a Cloudflare account.
- **Verified**: everything passed in a local `wrangler dev`.
- **Partial**: some passed. The badge says how many.
- **Blocked**: the lane could not install it.
- **Pending**: not run yet.

Old code runs through anachron and is scored the same way. Certification follows the codebase, not
one commit: a run on a newer commit counts toward the same three, and the row names the commit that
last passed.
