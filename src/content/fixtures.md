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
a test enabled it on a real Drupflare site and checked that it ran successfully: something it owns
where it has one (a field type, a route, a service, a form), otherwise that it enabled without error
and the site rendered. The note on each one says what was checked and on which release. An add-on
that only ran inside a codebase the lanes tried is **tested**, and one with no run at all is
**untested**, however likely it is to work. :pitch[Nothing is marked verified from reading code or from a similar add-on passing.]

An add-on written for Drupal 7 to 10 runs through anachron on a Drupal 11 site, is verified on the
same terms and carries the Anachron tag. Each add-on links to its own page: drupal.org, the WordPress
plugin directory, the Joomla Extensions Directory, or the repository or Packagist page for custom code.

## 🏗️ How a Codebase Is Verified

Each codebase is :pitch[pinned to an exact commit] and scored on thirteen capabilities: install,
container build, anonymous and logged-in pages, content edits, form submission, files, queues and
cron, outbound HTTP, updates, cache rebuilds, config import, and its own add-on workflow. Each is
recorded as it happened, with the reason written down when it fails. A WordPress or Joomla codebase
leaves out the rows its CMS cannot apply to, so it is scored on eleven or ten. WordPress has no
compiled container or config sync; Joomla has no compiled container or config sync, and its core and
extension updates are not built yet.

- **Certified**: three deployed runs in a row passed all thirteen. It keeps the badge while three
  of its newest four runs passed and the newest did.
- **Deployed**: all thirteen passed on a Worker deployed to a Cloudflare account.
- **Verified**: all thirteen passed in a local `wrangler dev`.
- **Partial**: some passed. The badge says how many, and its details say which failed and why.
- **Blocked**: the lane could not install it. The cause is recorded.
- **Pending**: not run yet.

Code written for an older core runs through anachron, the legacy compatibility layer, and is scored
the same way. The tags on each row are the CMS and whether it ran through anachron. The table is
regenerated from lane results, so a row changes only when a run records something.

A codebase is certified, not one commit of it. Runs on a newer commit count toward the same three in a
row, so a codebase under active development can still hold the badge. The row names the commit that
last passed: the release tag or branch while that commit is the newest. When a newer commit has not
been run yet, the row shows Deployed and names the certified commit. The next scheduled run on the new
commit decides whether it is certified.
