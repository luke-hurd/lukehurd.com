# Deploy — lukehurd.com

Single source of truth for how the site ships.

## Environments

| Branch    | URL                              | Webroot on SINGULARITY                  |
| --------- | -------------------------------- | --------------------------------------- |
| `develop` | `https://dev.lukehurd.com/`      | `/var/www/dev.lukehurd.com/public_html` |
| `main`    | `https://www.lukehurd.com/`      | `/var/www/lukehurd.com/public_html`     |

Push → GitHub Actions (`.github/workflows/deploy.yml`) rsyncs `public_html/` into the target webroot.

## How it works

- Trigger: `push` to `develop` or `main` (and manual `workflow_dispatch`).
- Runner: `ubuntu-latest`, checks out repo, sets up SSH from `DEPLOY_SSH_KEY` secret.
- Sync: `rsync -avz --no-perms --no-times` (preserves server ownership) with excludes (see below), then `chown -R www-data:www-data` + `chmod` fixup on the target. **No `--delete` in Phase 0** — live cleanup is manual until the Handoff marks delete safe.
- Verify: `curl -fsSI https://dev.lukehurd.com/` or `https://www.lukehurd.com/` after deploy.

Secrets required in GitHub → Settings → Secrets and variables → Actions:

- `DEPLOY_SSH_KEY` — private key for `root@68.183.153.53` (reuse from TMS)
- `DEPLOY_HOST` — `68.183.153.53`
- (optional) `DEPLOY_USER` — defaults to `root`

## What rsync excludes (never overwrite on the box)

```
.htaccess
spotify-config.php
.spotify-tokens.json
api/AuthKey_*.p8
api/*_tokens.json
sensor-debug.log
```

These are hand-edited or generated on the server. The workflow lists them as `--exclude` flags. `.htaccess` in particular holds live Stripe/Env keys and is not in git via `.gitignore`.

Also excluded from git entirely: `videos/`, `*.mp4`, `*.mov`, `*.webm`. Large media lives server-only/CDN.

## Staging gate

`dev.lukehurd.com` is cookie-gated. Visit once:

```
https://dev.lukehurd.com/?devkey=a4126d2e21d887d93862007b
```

Sets a 30-day `lukehurd_dev` cookie. Without it, HTML gets 403; assets/API/XHR pass through. See `SERVER.md`.

## Manual fallback (emergency only)

```bash
rsync -avz --no-perms --no-times \
  --exclude='.htaccess' \
  --exclude='spotify-config.php' \
  --exclude='.spotify-tokens.json' \
  --exclude='api/AuthKey_*.p8' \
  --exclude='api/*_tokens.json' \
  public_html/ root@68.183.153.53:/var/www/dev.lukehurd.com/public_html/
ssh root@68.183.153.53 "chown -R www-data:www-data /var/www/dev.lukehurd.com/public_html"
```

Live uses the same but with `/var/www/lukehurd.com/public_html` and `https://www.lukehurd.com/`.

Never use `--delete` on live until the Handoff explicitly says so — `private/`, hand-edited `.htaccess`, and server-generated tokens would be wiped.

## Certs

`www.lukehurd.com` and `dev.lukehurd.com` certs are managed by `certbot` on SINGULARITY (`/etc/letsencrypt/live/...`). New staging vhost runs `certbot --apache -d dev.lukehurd.com` once, then auto-renews.

## Troubleshooting

- 403 on dev: hit the `?devkey=` URL once, or check `/etc/apache2/sites-available/dev.lukehurd.com-le-ssl.conf` cookie name/key.
- Deploy permission denied: check `DEPLOY_SSH_KEY` is the `root`-authorized key (same as `~/.ssh/id_rsa` on this Mac).
- Files owned by `root` after deploy: the workflow `chown`s to `www-data`; manual rsyncs must do the same.
- Mixed content / no CSS: check `curl -I` on the target URL and Apache `apache2ctl -S`.
