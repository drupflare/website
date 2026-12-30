---
title: drangler
description: A quick dictionary of drangler, the command-line tool that deploys, operates and migrates Drupflare sites.
headline: drangler, in One Page
intro: >-
  One tool for a site's whole life: deploy it, run it, develop against it, move it on or off. Every
  command takes --json.
---

## :icon-tile{icon="i-lucide-package" tone="orange"} Install

**One install, any platform.** Releases also ship :pitch[a single-file binary for Linux, macOS and
Windows on x64 and arm64] with a `SHA256SUMS` file.

```sh
bun add -g @drupflare/drangler
# or
npm i -g @drupflare/drangler
```

## :icon-tile{icon="i-lucide-rocket" tone="blue"} First Time

**Three commands to a checked setup.** drangler needs `ssh` and `wrangler`.

```sh
npm i -g @drupflare/drangler wrangler
wrangler login     # opens a browser to approve access to your Cloudflare account
drangler doctor    # checks ssh, wrangler and the sign-in, and says how to fix what is missing
```

Every command accepts these flags:

| Flag              | What it does                                                             |
| ----------------- | ------------------------------------------------------------------------ |
| `--dry-run`       | print what the command would do, and do none of it                       |
| `--json`          | print the report as one JSON object, for scripts                         |
| `--yes`, `-y`     | consent for anything that changes a live site                            |
| `--site <origin>` | the site to act on, such as `https://my-site.example`                    |
| `--token <token>` | the owner token when it is not saved; `DRUPFLARE_OWNER_TOKEN` also works |
| `--timeout <ms>`  | the per-request timeout                                                  |
| `--verbose`, `-v` | print every command and request                                          |
| `--quiet`, `-q`   | hide progress; the report still prints                                   |

## :icon-tile{icon="i-lucide-list-checks" tone="green"} Common Jobs

**Try Drupal on your laptop.** It serves at `http://localhost:8787`.

```sh
drangler dev
```

**Put it on Cloudflare.** The claim prints the administrator password and the owner token, and
stores the token in your keychain.

```sh
drangler deploy
drangler site claim my-site.example --title "My Site" --save
```

**Get a lost owner token back.** You need write access to the Cloudflare account.

```sh
drangler recover-token my-site.example --store
```

**Copy an existing site.** :pitch[The live site is not touched.] See [Migrate](/migrate) for every
flag, including `--deploy` and `--all-sites`.

```sh
drangler preview --host deploy@old.example
```

**Watch it.** Both exit non-zero on a problem, so they fit a monitor or CI job.

```sh
drangler status my-site.example
drangler health my-site.example
```

**Upgrade in one step.**

```sh
drangler site upgrade my-site.example
```

## :icon-tile{icon="i-lucide-wrench" tone="orange"} Set Up and Run Locally

| Command    | What it does                                                   |
| ---------- | -------------------------------------------------------------- |
| `doctor`   | Checks the toolchain, the Cloudflare credential and the config |
| `init`     | Connects this machine to a site and records where it went      |
| `build`    | Clones the worker and builds it into a deployable tree         |
| `validate` | Everything that has to hold before `dev` or `deploy` works     |
| `dev`      | Builds if needed, checks, then runs Drupal on your machine     |

## :icon-tile{icon="i-lucide-cloud-upload" tone="blue"} Deploy and Update

| Command                  | What it does                                             |
| ------------------------ | -------------------------------------------------------- |
| `deploy`                 | Builds if needed, checks, then deploys to your account   |
| `site claim <target>`    | Mints the administrator password and the owner token     |
| `recover-token <target>` | Gets a lost owner token back; `--store` keeps it         |
| `update [worker]`        | Moves a checkout to another version, and its worker      |
| `site upgrade <target>`  | Deploys, waits for the database replay, runs the updates |
| `site updb <target>`     | Reads Drupal's update chain and drives one step of it    |
| `domain add <host>`      | Maps a hostname to the site and adds its Custom Domain   |

## :icon-tile{icon="i-lucide-activity" tone="green"} Operate a Site

| Command                     | What it does                                                               |
| --------------------------- | -------------------------------------------------------------------------- |
| `status <target>`           | What is deployed: plan, version, claim state                               |
| `health <target>`           | Probes a site and reports which cache tier answered                        |
| `heal <target>`             | Reports the repair ladder and performs the repairs it can                  |
| `reconcile <target>`        | What a site still owes the shipped release, and drives it                  |
| `sweep <target>`            | How much of the site is cached, and what the scheduler decided             |
| `audit <target>`            | The site's owner audit log; `--verify` recomputes its hash chain           |
| `site invalidate`           | Purges cached pages by tag, or retires them all at once                    |
| `setup cloudflare <target>` | Whether a Cloudflare account grant is connected; `--disconnect` revokes it |
| `setup mail <target>`       | Sending-domain onboarding: what is set up, and takes the next step         |
| `setup identity <target>`   | The OpenID Connect provider: read it, set it or clear it                   |

`health` verdicts are `ok`, `warming` (a new site unpacking its database, so wait), `degraded`,
`unreachable` and `not-drupflare`. Its `tier` line says what answered: `EDGE`, `HIT`, `KV` or
`RENDER`.

## :icon-tile{icon="i-lucide-terminal" tone="orange"} Run Sites From the Terminal

**Run your fleet from a shell.** `drangler login` opens the browser, and you pick the organization
and permissions. After that these commands need no owner token and no checkout.

| Command                                     | What it does                                                  |
| ------------------------------------------- | ------------------------------------------------------------- |
| `login`, `logout`, `whoami`                 | Sign in, revoke the key, show the account and scopes          |
| `sites list`, `info`, `create`, `health`    | The organization's sites and one site's health                |
| `sites upgrade`, `rollback`                 | Move a site to the current release, or back to an earlier one |
| `sites link`, `push`, `revisions`, `revert` | Link a project, push a build or custom code, undo it          |
| `ops list`, `watch`, `retry`                | Follow an operation, or start a failed one again              |
| `backups`, `restore-points`                 | List, create and verify backups                               |
| `modules`, `config`                         | Search, install and enable modules; read and change settings  |
| `environments`, `previews`, `remotes`       | Staging and dev copies, temporary previews, attached repos    |
| `budget`, `usage`, `domains`, `keys`        | The spend budget, views per day, domains and keys             |

Deleting a site, attaching a domain or revealing an owner token stays in the dashboard. The command
prints the page and exits `3`.

## :icon-tile{icon="i-lucide-truck" tone="blue"} Migrate

| Command               | What it does                                                   |
| --------------------- | -------------------------------------------------------------- |
| `preview`             | Surveys, converts and brings up a working duplicate of a site  |
| `migrate survey`      | Reads a server-hosted Drupal over SSH, read-only               |
| `migrate eligibility` | Can this site move today, and what would have to change        |
| `migrate plan`        | Scores a survey and orders the work, in either direction       |
| `migrate convert`     | Converts a SQL dump between MySQL and SQLite, or PostgreSQL in |
| `migrate install`     | Lands a converted database in a workspace, with a backup       |
| `migrate restore`     | Puts a backup set back where it came from                      |
| `migrate export`      | Pulls a deployed site's database out                           |
| `migrate delta`       | The second pass of content that changed during a move          |
| `migrate cutover`     | The checklist a person confirms while traffic switches         |
| `migrate files`       | Writes the managed files in a dump back onto a filesystem      |

## :icon-tile{icon="i-lucide-puzzle" tone="green"} Develop a Module

**Push a one-file change by sending one file.** `drangler modify` puts a custom module or theme on a
live site one revision at a time. A rollback sends nothing.

```console
$ cd ~/work/events
$ drangler modify init --site https://my-site.example
detected      module-project (/work/events/events.info.yml)
package       events
mounts to     modules/custom/events

$ drangler modify check --php php
files         24 kept, 3 skipped
lint          24 of 24 ok (php 8.4.12)

$ drangler modify upload --message "add the event listing"
plan          24 files, 2 not on the site, 22 already there
commit        rev 9f2c1ab4
verify        kernel booted
```

`verify kernel booted` is the line that matters. If the new code would stop Drupal from booting,
:pitch[the site restores the previous revision on its own] and the command exits `1`. Turn a new
module on once with `drangler modify enable events`.

```sh
drangler modify revisions        # newest first, the last five are kept
drangler modify rollback --yes   # back to the one before
drangler modify activate 3d81ee07 --yes
```

| Command                 | Use it to                                                    |
| ----------------------- | ------------------------------------------------------------ |
| `modify status`         | compare what is live on the site with what is on disk        |
| `modify diff`           | list the files an upload would send; exits `3` if any        |
| `modify release --tag`  | upload from a tagged commit, refusing uncommitted edits      |
| `modify list`           | uploaded packages, and the git repositories the site follows |
| `modify require <name>` | install contrib from drupal.org or Packagist                 |
| `modify drop <rev>`     | delete an old revision and the files only it used            |
| `modify dev`            | run `drangler dev` with this project mounted, live-reloading |

Contrib comes from the registry: `drangler modify require drupal/pathauto drupal/metatag --enable`.
Pin a version with `--constraint`. Patches and private repositories go through
`drangler build --project <dir>`.

## :icon-tile{icon="i-lucide-cloud" tone="orange"} Cloudflare Helpers

| Command                    | What it does                                        |
| -------------------------- | --------------------------------------------------- |
| `cf whoami`                | Which Cloudflare credential drangler would use      |
| `cf workers`               | Lists the account's workers against a saved list    |
| `cf versions <worker>`     | The versions the platform still holds               |
| `cf rollback <worker> <v>` | Points a worker back at a version it already holds  |
| `cf secret <worker> …`     | Lists, sets or removes a secret without printing it |
| `secrets scan <paths…>`    | Finds credentials in a dump or a tree, masked       |

## :icon-tile{icon="i-lucide-sliders-horizontal" tone="blue"} Configuration

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `config where`         | Which file supplied each setting                        |
| `config check <file>`  | Scores a wrangler config against known-bad setups       |
| `config levers <file>` | The optional features a config declares, and each state |

Settings resolve from a flag, then an environment variable, then a `drangler.json` in the nearest
parent directory, then your user config. :pitch[The owner token never goes in `drangler.json`.] It
lives in your system keychain, and in your user config with owner-only permissions when there's no
keychain. Lookup order: `--token`, `DRUPFLARE_OWNER_TOKEN`, keychain, global config.

### Recovering the Owner Token

**Prove you own the Cloudflare account and get the token back.** drangler writes a one-minute,
single-use proof into the deployment's `CONFIG_KV` through your wrangler login. :pitch[Recovery does
not rotate the token], so anything holding it keeps working.

- It needs a `wrangler login` or `CLOUDFLARE_API_TOKEN` that can edit KV. `--account` picks one.
- `--kv-namespace` names the namespace, or drangler reads the `CONFIG_KV` binding in
  `wrangler.jsonc`.
- A proof can take a minute to arrive, so drangler retries up to eight times.
- `--json` puts the token in `ownerToken`.

## :icon-tile{icon="i-lucide-scan-search" tone="green"} Reading the Output

**A short report on stdout, progress on stderr.** `--json` prints :pitch[the same fields as one JSON
object].

| Exit Code | Meaning                                                       |
| --------- | ------------------------------------------------------------- |
| `0`       | done                                                          |
| `1`       | the check could not run, such as a network failure            |
| `2`       | the input was wrong, such as a missing flag                   |
| `3`       | it ran and found something: a blocker, a secret, a difference |

## :icon-tile{icon="i-lucide-pen-line" tone="orange"} What Writes

**Nothing in drangler deletes a file or a directory.**

- `build`, `migrate install`, `update` and `preview` write to a local workspace.
- `preview --deploy` also creates a Cloudflare Access application and deploys a new worker.
- `site`, `heal`, `modify`, `reconcile --run` and `sweep --run` change a live site and need the owner
  token. Anything that changes what visitors see also needs `--yes`.
- `sites`, `ops` and the owner commands write through the dashboard with your API key.
- `recover-token` writes one record that expires in a minute.

The full reference is in the [drangler README](https://github.com/drupflare/drangler#readme).
