---
title: Security
description: What running a CMS in WebAssembly on Cloudflare Workers removes from the attack surface, and the evidence for each claim.
headline: No Server to Take Over
intro: >-
  A bug in Drupal still compromises a Drupal site. Then the attacker lands in a PHP interpreter behind
  three layers of isolation, with no operating system to explore.
---

::claim{emoji="🧱" figure="3" title="Layers Around PHP"}
PHP runs as WebAssembly inside a V8 isolate, inside Cloudflare's process sandbox, which
:pitch[uses Linux namespaces and seccomp to prohibit all access to the filesystem and network], in
Cloudflare's own words. No web server, PHP-FPM pool, SSH daemon or inbound socket. The interpreter's
`posix_spawnp` aborts, so PHP has no process to start. The sandboxes belong to the runtime, so they
surround WordPress and Joomla the same way.
::

::claim{emoji="🗺️" figure="12" title="Attack Classes Removed"}
We mapped 24 published vulnerabilities and incident classes, from Drupalgeddon to Shellshock and
PHP2Shell. :pitch[Twelve need a component a Drupflare site does not have], four more are contained by
the sandbox, and eight work as they do on any host.
::

::claim{emoji="⏱️" figure="<24h" title="Cloudflare's Stated V8 Patch Gap"}
Cloudflare states that :pitch[the Workers patch gap is under 24 hours]. Drupal core and the PHP
interpreter update through Drupflare releases.
::

::claim{emoji="⏪" figure="30" title="Days of Point-in-Time Recovery"}
:pitch[Restore a site to any point in the past 30 days], with an undo bookmark. See
[Recovery](https://docs.drupflare.com/operating/recovery.html).
::

## 🧭 What It Removes

**Each attack below needs something a Drupflare site does not contain.** The full map, with advisories
and sources, is on the [security page of the docs](https://docs.drupflare.com/security/index.html).
Each claim there is tagged read, measured or inferred, and one we could not establish counts as open.

| Attack                                         | Needs                                                                           | On Drupflare                                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| PHP-FPM behind nginx, CVE-2019-11043           | A FastCGI process manager and a web server                                      | Neither exists                                                               |
| PHP-CGI on Windows, CVE-2024-4577              | The CGI interface on Windows with Apache                                        | Neither exists                                                               |
| Shellshock, CVE-2014-6271                      | Bash reached through CGI                                                        | No shell and no CGI                                                          |
| Apache path traversal, CVE-2021-41773          | Apache 2.4.49 and a filesystem to traverse                                      | Neither exists                                                               |
| ImageMagick delegates, CVE-2016-3714           | A shell for the delegate to call                                                | No shell, and image work runs in JS                                          |
| Container and kernel escapes                   | A process on a shared Linux kernel                                              | That kernel belongs to the platform                                          |
| PHP SoapServer use-after-free, CVE-2026-7261   | The `soap` extension                                                            | Not compiled into the interpreter                                            |
| PHP2Shell, CVE-2026-109618 and CVE-2026-109619 | A request startup and shutdown on every request, and an enforced `memory_limit` | Neither exists: PHP runs inside one retained request on the system allocator |

`soap`, `phar`, `intl`, `gd`, `openssl`, `exif` and `sqlite` are not compiled in. **No extension, no
bug to reach.**

## 🔐 Hardened Past the Sandbox

**Assume an attacker is already inside PHP. We closed the ways to dig in.** Of 19 attack classes, 4
move from open to removed, 13 to contained, and 2 stay open.

- **Your owner token can't be read from the database.** Only its SHA-256 is kept, in storage SQL can't
  reach.
- **Planted code gets caught.** Module files and the interpreter's saved memory image are checked
  against sealed SHA-256 records before they run.
- **Owner actions leave a trail.** `drangler audit --verify` recomputes the hash-chained log.
- **Pages don't leak between visitors.** A response that varies by `Accept`, `Origin` or `User-Agent`
  is never stored.
- **PHP stays inside the box.** No raw sockets, no JavaScript globals, and the outbound guard refuses
  private addresses. A tenant can't switch it off.
- **Installs are checked.** drupal.org archives are verified against published digests, and a
  Content-Security-Policy baseline guards against framing (report-only by default on paid sites).
- **PHP2Shell is patched.** The interpreter runs PHP 8.5.12.

Three gaps remain, and the docs list them: a Drupal admin can remove the Content-Security-Policy
baseline through `RESPONSE_HEADERS`, a planted row on a read replica lane isn't checked, and Packagist
installs aren't digest-verified.

To report a vulnerability, use the private link in the
[security policy](https://github.com/drupflare/worker/security/policy).

:deploy-button
