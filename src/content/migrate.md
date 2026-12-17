---
title: Migrate
description: Move an existing Drupal site onto Drupflare without rebuilding it, check it before anything changes, and move it back whenever you like.
headline: Bring the Site You Already Have
intro: >-
  You don't need a new website. You need the one you have to stop costing a server and a patch
  window. Drupflare checks it before anything moves, and you can leave any time.
---

## 🧰 Before You Start

**Everything runs on your own computer.** drangler connects to the old server over SSH, runs
read-only commands, and copies the answers back. Nothing gets installed on the server.

1. **drangler:** `npm i -g @drupflare/drangler wrangler`, or grab the single-file binary from the
   [releases page](https://github.com/drupflare/drangler/releases).
2. **SSH access** as a user who can run `drush` in the Drupal root. This prints the Drupal version if
   it works:

   ```sh
   ssh deploy@old.example 'cd /var/www/html && drush status'
   ```

3. **A Cloudflare account.** Run `wrangler login`, or set `CLOUDFLARE_API_TOKEN` on a machine with no
   browser.

Check it all in one go:

```sh
drangler doctor --source deploy@old.example --root /var/www/html
```

`--root` is optional. `preview` finds the Drupal root from the server's web configuration, and
`--site <hostname>` picks one when the server runs several. If your code is in git, a preview copies
the server's disk, uncommitted edits included.

## ⚡ One Command: `drangler preview`

**One command gives you a working duplicate of your site to click through.** It surveys the server,
converts the database, copies files and code, and runs the copy on your machine or your Cloudflare
account.

```sh
drangler preview --host deploy@old.example
```

:pitch[A preview is a duplicate, never a replacement.] Every command on the old server is read-only
and the live site keeps serving. It asks before each of its twelve steps. `--full` asks once,
`--confirm <host>` never asks, and `--dry-run` runs nothing and prints the plan.

**What comes across:**

- The database (MySQL, MariaDB or PostgreSQL), with administrator accounts and passwords.
- Public and private files. Image styles and aggregated CSS and JS are rebuilt.
- Custom and contrib code from `modules/`, `themes/`, `profiles/` and `libraries/`. Missing Composer
  libraries install from the registry, and failures are listed as ready commands.
- Literal `$config` and `$settings` values, and a Redis connection as a Redis URL.
- Application state kept in Redis, such as mailed tokens.
- Redirects and response headers from `.htaccess`, and docroot files like `ads.txt` and
  `.well-known/`.

It ends by comparing the duplicate with the source: counts, the front page, the login page, a public
file and every `--check` page. `preview` needs worker 1.0.4 or later.

| Flag                        | What it does                                                                |
| --------------------------- | --------------------------------------------------------------------------- |
| `--host`, `--identity`      | the server as `user@host[:port]`, and an SSH key when it's not your default |
| `--root`, `--site`          | the Drupal root, and which site on a multisite server                       |
| `--dry-run`, `--full`       | print the plan and run nothing, or confirm once                             |
| `--confirm <host>`          | no prompts; the value must name the host                                    |
| `--check <path...>`         | more pages to compare with the live site                                    |
| `--source-url`              | the live site's address, so each page must match its status                 |
| `--all-sites`, `--login`    | preview every site on the docroot, and drive create, edit and upload        |
| `--follow <module=repo...>` | keep a module current from git; polled every 5 minutes                      |
| `--carry-key <name...>`     | bring one blanked credential into the copy                                  |
| `--hold-mail`               | local only: queue the copy's mail and send none                             |
| `--deploy`                  | run the copy on your Cloudflare account behind Access                       |
| `--access-email`            | with `--deploy`, who may open it; the wrangler login by default             |
| `--plan <free or paid>`     | the Workers plan the copy models                                            |
| `--out`, `--port`           | where the copy lives, and the local port (8787)                             |

Every choice also reads a `DRANGLER_PREVIEW_<NAME>` variable, such as `DRANGLER_PREVIEW_CONFIRM`.
A flag wins, and a question nobody can answer is refused, so CI never hangs.

### What Preview Decides for You

:pitch[A copy of your site can't act as your site.]

- **Secrets are blanked.** Payment keys, API keys, mail logins and OAuth secrets are emptied in the
  copy and listed by name. `--carry-key` brings one back.
- **CSS and JS aggregation is switched off.** The worker combines files at the edge instead.
- **Mail has no relay.** Add one when you want the copy to send.
- **`--deploy` is private.** It puts a Cloudflare Access login in front before the first upload,
  and changes nothing in DNS. Your API token needs Access edit rights. Remove the copy with
  `wrangler delete --name drupflare-preview-<host>-<source id>`.
- **The first start is slow.** The site unpacks its database once, and preview restarts it up to
  five times if it has to.
- **A followed module stays current.** A change that adds a Composer package needs
  `drangler build --project` in the module's own CI.

The steps below are what preview runs. Each is also a command of its own.

## 🔎 1. Survey, Without Touching Anything

**Read everything, write nothing.**

```sh
drangler migrate survey --host deploy@old.example --root /var/www/html --out survey.json
```

`--dry-run` lists every command before you hand over a key. `--resume` re-runs only the steps that
didn't finish.

## 🚦 2. Get a Verdict Before You Commit

**GO, GO WITH CHANGES or NO, with the reason behind each finding.** Anything it couldn't measure is
reported as unmeasured, :pitch[never quietly passed].

```sh
drangler migrate eligibility --survey survey.json
drangler migrate plan --survey survey.json --to workers
```

`migrate plan` orders the work, and `--code <dir>` also checks your modules for Drupal 11 support.
A Drupal 10 site is planned as a major upgrade, and `drangler site updb` runs the database updates
after the move. :pitch[Drupal 10 reached end of life on December 9, 2026.]

## 🔁 3. Convert the Database

**MySQL, MariaDB or PostgreSQL in, SQLite out.** The converter :pitch[refuses what it can't
translate exactly] and names the statement. It needs `sqlite3` on your computer.

```sh
ssh deploy@old.example 'cd /var/www/html && drush sql:dump --extra-dump=--hex-blob' > site.sql
drangler migrate convert --from mysql --to sqlite --in site.sql --out site.sqlite.sql
sqlite3 site.sqlite < site.sqlite.sql
drangler migrate install --db site.sqlite --repack
```

Use `--from pgsql` for a `pg_dump`. Every file it replaces is backed up first, and
`drangler migrate restore --backup <dir>` puts the set back.

## 📦 4. Bring the Code

**Contrib, patches and custom code each have a command.** `build --project` runs composer on your
machine, applies your patches (patched core included) and uploads only what the shipped pack lacks.
`modify upload` sends the profile, custom modules and themes, boots Drupal before a revision goes
live, and rolls back one that would fatal.

```sh
drangler site claim https://my-site.example --title "My Site"
drangler build --project ~/work/my-site --site https://my-site.example --yes
drangler modify upload --dir ~/work/my-site/web/profiles/custom/my_profile --site https://my-site.example --yes
drangler site updb https://my-site.example --steps 200 --no-snapshot --yes
```

## 🚀 5. Deploy and Cut Over

**Switch traffic after a short read-only window.** `drangler migrate cutover --checklist` prints
the steps a person confirms. `drangler migrate delta` carries the content that changed during the
move and prints the statement that re-seeds the id counters.

## 🧪 Check It Yourself

**Rebuild a Verified result on your own machine.**
[Thunder](https://github.com/thunder/thunder-distribution) is on the [fixtures page](/fixtures), and
[Reproducing Thunder](https://docs.drupflare.com/getting-started/reproduce-thunder.html) takes you
from an empty checkout to a scored site.

## 🚪 Leaving Is Part of the Plan

:pitch[No lock-in is a promise you can test on day one.] Export the database, convert it back to
MySQL, and `migrate plan --to vps` lists the settings a conventional host needs. Export needs your
owner token. Copy uploaded files separately.

```sh
drangler migrate export --url my-site.example --out worker.sql
drangler migrate convert --from sqlite --to mysql --in worker.sql --out vps.sql
```

## 🏛️ Built for Organisations That Cannot Rebuild

**Dozens of old Drupal sites, no rewrite, no servers.** Universities, councils and non-profits keep
sites that still matter. Drupflare keeps them as they are and :pitch[makes every step reversible].
Running Drupal 7 to 10 code? [anachron](https://github.com/drupflare/anachron) runs it on a current
core. The [drangler page](/drangler) lists every command.

:deploy-button
