---
title: Fixtures
description: Every add-on and production codebase Drupflare is tested against, and how each one is verified.
headline: Tested Against Real Sites
intro: >-
  Every add-on and codebase on this page runs on a real Drupflare site, and what it does is
  asserted. Nothing is marked from reading source.
---

## 🔬 How an Add-on Is Verified

An add-on is a Drupal module, a WordPress plugin or a Joomla extension. It is **verified** only when
a test enabled it on a real Drupflare site and checked something it owns: a field type, a route, a
service, a form. The note on each one says what was checked and on which release. An add-on without
that test is **untested**, however likely it is to work. :pitch[Nothing is marked verified from reading code or from a similar add-on passing.]

## 🏗️ How a Codebase Is Verified

Each codebase is :pitch[pinned to an exact commit] and scored on thirteen capabilities: install,
container build, anonymous and logged-in pages, content edits, form submission, files, queues and
cron, outbound HTTP, updates, cache rebuilds, config import, and its own add-on workflow. Each is
recorded as it happened, with the reason written down when it fails.

- **Certified**: three deployed runs in a row passed all thirteen. It keeps the badge while three
  of its newest four runs passed and the newest did.
- **Deployed**: all thirteen passed on a Worker deployed to a Cloudflare account.
- **Verified**: all thirteen passed in a local `wrangler dev`.
- **Partial**: some passed. The badge says how many, and its details say which failed and why.
- **Blocked**: the lane could not install it. The cause is recorded.
- **Pending**: not run yet.

Code written for an older core runs through anachron, the legacy compatibility layer, and is scored
the same way. The tags on each row are the CMS and whether it ran through anachron. The table is
regenerated from lane results, so a row changes only when a run on its pinned commit records
something.
