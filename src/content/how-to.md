---
title: How-To
description: Deploy Drupflare to your own Cloudflare account, claim it, and run it, from one click to the command line.
headline: Launch Your Site
intro: >-
  Empty Cloudflare account to live site on your own domain. One click, or a few commands.
---

## 🧾 Before You Start

**You need a Cloudflare account and a GitHub account.** :pitch[The free Cloudflare plan runs a site].
The $5 Workers Paid plan is one variable away. Managed hosting is coming. Today you run Drupflare on
your own Cloudflare account, or on your own servers with [bastion](#on-your-own-servers).

A deploy creates these on your account. R2 file storage is optional and off by default:

| Binding        | Type           | What it holds                                           |
| -------------- | -------------- | ------------------------------------------------------- |
| `SITE`         | Durable Object | the site itself: PHP, the CMS and the SQLite database   |
| `RENDER_LANES` | Durable Object | image style rendering, done at upload time              |
| `ASSETS`       | Workers Assets | the CMS's core files, the packed database and themes    |
| `CONFIG_KV`    | KV             | the runtime settings you change without a redeploy      |
| `PAGE_KV`      | KV             | stored pages shared across Cloudflare locations         |
| `FLEET_DB`     | D1             | an inventory of your sites, useful once you run several |

## 🧬 Which CMS

**Drupal, WordPress and Joomla run today.** Every deploy route below gives you Drupal. WordPress and Joomla run in the
same runtime with their own builds in the [worker repo](https://github.com/drupflare/worker), and the
[fixtures page](/fixtures) tracks how far each has been proven. Claiming, domains, spool, mail and the
owner routes work the same for every CMS.

## 🧑‍🚀 The Quick Path with drangler

**From nothing to a deployed site in a handful of commands.** drangler runs on your own computer, and
`doctor` checks your tools and your Cloudflare sign-in.

```sh
npm i -g @drupflare/drangler wrangler
wrangler login
drangler doctor
drangler dev                                   # a real Drupal site at http://localhost:8787
drangler deploy                                # the same site on your Cloudflare account
drangler site claim my-site.example --save     # prints the admin password and owner token once
drangler health my-site.example                # is it up, and which cache tier answered
```

`deploy` prints the site's address, such as `https://drupflare.<your-subdomain>.workers.dev`. Use it
wherever this page says `my-site.example`. :pitch[What you tried locally is what you deploy.]

## 🚀 1. Deploy

**Deploy in one click.** Press the button, name the repository and the worker, and connect GitHub.
:pitch[Nothing is installed locally.]

:deploy-button

Or run `drangler deploy`. Or build by hand with [Bun](https://bun.sh), Node 24 or newer, and
`bunx wrangler login`:

```sh
git clone https://github.com/drupflare/worker.git
cd worker
bun install
bun run hydrate   # the generated Drupal tree and the interpreter, which a clone does not carry
bun run deploy
```

## ⏳ 2. Wait for the First Boot

**A real page answers within seconds of the deploy.** Until then you see a self-refreshing page, or a
`503` with the body `migrating`. `x-cfw-migrate` shows progress as `<chunk>/<chunks>`.

## 🔑 3. Claim the Site

**Open the site and claim it with one click.** Enter a site name, an administrator email and, if you
want one, a password. Or use `drangler site claim my-site.example --save`, or plain HTTP:

```sh
curl -X POST "https://my-site.example/firstrun" \
  -H 'content-type: application/json' \
  -d '{"siteName":"My Site","adminMail":"you@example.com"}'
```

The response carries `adminPass` and `ownerToken`. **Each is shown once. Save both.** Pass `adminPass`
to choose your own password. The body also takes `siteMail`, `adminName` and `timezone`. `GET
/firstrun` reports whether the site is claimed, and a second claim answers 409.

**Claim from the domain you intend to keep.** The claim pins the address every absolute URL is built on.

## 👤 4. Log In

**Two credentials, two doors.** Log in at `/user/login` as `admin` with the claim password. That
account reaches the CMS's administration pages. :pitch[The owner token is a different credential.] It
signs you in at `/_cfw/login` and authorises these routes as `Authorization: Bearer <ownerToken>`:

| Route         | What it does                                         |
| ------------- | ---------------------------------------------------- |
| `/export`     | downloads the whole site database                    |
| `/health`     | the health ledger, repair state and budget forecasts |
| `/settings`   | reads and changes the runtime levers                 |
| `/setup/mail` | sets up a sending domain for outgoing mail           |
| `/setup/oidc` | sets the OpenID Connect issuer and client id         |

## 🌐 5. Use Your Own Domain

**Two commands, and the certificate comes with it.**

```sh
drangler domain add www.example.org https://www.example.org
drangler deploy
```

When the domain's DNS is on Cloudflare in the same account, :pitch[the deploy creates the DNS record and
the certificate]. A hostname that already has a DNS record is refused until you delete it. Add as many
hostnames as you like. If you claimed the site on `workers.dev` first, set `SITE_ORIGIN` to your main
domain and redeploy. `SITE_ORIGIN` wins over the pinned address.

## 💳 6. Choose Free or Paid

**:pitch[3.04 million views a month on the free plan], across every site on the account.** An R2 page
mirror lifts that to 13.3 million (modelled; the
[free plan page](https://docs.drupflare.com/impact/economics/free-plan-and-warming.html) has the
working). Quotas reset at midnight UTC.

The $5 Workers Paid plan raises the limits and keeps sites warm. Set `PLAN` to `paid` in
`wrangler.jsonc` and redeploy, or write the `plan` key in `CONFIG_KV` and skip the redeploy. Warming
changes at runtime, and `GET /settings` lists every lever:

```sh
curl -X PUT "https://my-site.example/settings" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -H 'content-type: application/json' \
  -d '{"SITE_WARM":"1","WARM_INTERVAL_MS":"30000"}'
```

**Spool answers repeat views on the visitor's own device.** It is on for every plan and every CMS.
`SPOOL=0` turns it off. `SPOOL_EXCLUDE`, `SPOOL_IMAGES`, `SPOOL_VIDEO` and `SPOOL_EMBEDS` tune it, and
the [spool report](https://docs.drupflare.com/impact/energy/views.html#what-spool-adds) has the
measurements.

## ✉️ 7. Mail, Sign-On and Redis

- **Mail:** `/setup/mail` onboards a sending domain. `MAIL_TRANSPORT` defaults to `auto`: a
  `SEND_EMAIL` binding, then Cloudflare's Email Sending API, then your relay in `SMTP_HOST`,
  `SMTP_USER` and `SMTP_PASS`. `MAIL_FROM` sets the default From.
- **Single sign-on:** `/setup/oidc` sets the issuer and client id, and `OIDC_CLIENT_SECRET` holds the
  secret. Register `https://<your-site>/oidc?action=callback` with the provider.
- **Redis:** `bunx wrangler secret put REDIS_URL`, as `redis://user:pass@host:6379/0` or `rediss://`.

## 🧩 8. Install Modules

**One command from drupal.org or Packagist.** drangler checks the package against the shipped Drupal
versions, installs it with its dependencies, and turns it on:

```sh
drangler modify require drupal/pathauto drupal/metatag --enable
```

The same steps are owner routes: `/installable?module=pathauto`, `/install?module=pathauto` and
`/enable?module=pathauto`. `/install-lock` installs a whole composer lock and can undo it, and
`/_cfw/extend` runs it all in a browser. drupal.org downloads are checked against published digests.

**WordPress plugins and themes** come from a pinned registry with SHA-256 digests and a rollback. See
the [WordPress packages docs](https://docs.drupflare.com/configuration/operations/wordpress-packages.html).
**A module you wrote** arrives through `drangler modify` or a git remote. The [fixtures page](/fixtures)
lists every module :pitch[verified on a real Drupflare site].

## 🧑‍💻 9. Contribute Code

**A module that would fatal is rolled back automatically.** Every upload boots the site first, and it
carries the data files, libraries and binary assets a module reads.

```sh
cd ~/work/my_module
drangler modify init --site https://my-site.example
drangler modify check --php php
drangler modify upload --message "add the event listing"
```

- **Iterate locally:** `drangler dev --modify .` re-uploads on every change.
- **Ship a release:** `drangler modify release --tag v1.2.0` refuses a dirty working tree.
- **Undo:** `drangler modify rollback --yes` restores the previous revision. The site keeps the last
  five, and `drangler modify revisions` lists them.

## 🛠️ 10. Maintain the Site

**:pitch[Most upkeep happens on its own.]** Cron runs inside the site, changed pages re-render in the
background, and release fixes reach existing sites through reconciliation.

**Update Drupflare.** The deploy button made a copy of the worker. Add the original as a remote once
and merge from it:

```sh
git remote add template https://github.com/drupflare/worker
git fetch --all
git merge template --allow-unrelated-histories -m "chore: merge upstream"
```

Pushing the merge deploys it when the repository is connected to Cloudflare. `drangler update my-site`
updates the checkout and deploys. `drangler site upgrade my-site` deploys, waits for the new release,
then runs Drupal's database updates. `drangler site updb my-site --step` runs them one at a time, and
`--snapshot <dir>` exports first.

**Check on it:** `drangler status my-site.example` shows what is deployed and whether it is claimed.
`drangler reconcile my-site.example` shows what the site still owes the current release.

**Leave whenever you like.** The export is the whole database. `?secrets=1` adds the owner token and
hash salt a full restore needs.

```sh
curl -H "Authorization: Bearer $OWNER_TOKEN" "https://my-site.example/export" -o site.sqlite
```

`drangler migrate export` does the same, and `drangler migrate convert` turns the dump into MySQL.

## 🧳 Bring Your Own Site

**Your existing Drupal site moves in without a rebuild.** [Migrate](/migrate) walks it from a read-only
survey to cutover. Code written for Drupal 7 through 10 runs on a current core through
[anachron](https://github.com/drupflare/anachron).

## 🏰 On Your Own Servers

**:pitch[The same release runs on Linux as one binary]**, with [bastion](https://github.com/drupflare/bastion).
It brings TLS, per-tenant limits, storage, backups and metrics.

```sh
curl -fsSL https://github.com/drupflare/bastion/releases/latest/download/bastion-linux-x64 -o bastion
install -m 0755 bastion /usr/local/bin/bastion
bastion init
bastion doctor
bastion tenant add acme --cpu 2 --memory 4Gi
bastion site add www.example.edu --tenant acme --bundle ./payload.tar.gz
bastion up
```

`payload.tar.gz` ships with every release. The [bastion README](https://github.com/drupflare/bastion#readme) has the rest.

## 🩺 When Something Looks Wrong

- **`503 migrating`** after a deploy is the first boot. :pitch[Wait a few seconds.]
- **"Try Again in a Moment", a 500 or a 1101** early in admin work: the site restarted under memory
  pressure. Reload.
- **Read-only on the free plan:** the daily write budget ran out. It resets at midnight UTC.
- **Lost admin password:** use the CMS's password reset, which needs mail.
- **Lost owner token:** `drangler recover-token my-site.example --store`. It proves you can write to the
  site's `CONFIG_KV`, replaces the token and saves it to your keychain.
