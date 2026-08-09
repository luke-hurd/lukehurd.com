# Git Flow — lukehurd.com

## Branches

- `main` — live. What's on `main` is what's on `https://www.lukehurd.com/`.
- `develop` — staging. What's on `develop` is what's on `https://dev.lukehurd.com/`.

No other long-lived branches. Feature branches merge to `develop` first.

## Workflow

1. Branch off `develop`: `git checkout -b feat/work-index develop`
2. Work, commit, push the feature branch.
3. Open PR → `develop`. Merge (squash or merge commit) → auto-deploys to staging.
4. Verify on `https://dev.lukehurd.com/?devkey=a4126d2e21d887d93862007b` (once per browser).
5. PR `develop` → `main` when staging looks good. Merge → auto-deploys to live.
6. Tag releases if you want: `git tag v2026.08.08 && git push --tags`.

## Rules

- **Always stage first.** Never push straight to `main` without a green `develop` deploy.
- CI is the deploy. Don't hand-rsync outside the emergency fallback in `DEPLOY.md`.
- Keep `SERVER.md` out of git. Keep secrets and videos out of git (`.gitignore`).
- `public_html/.htaccess` is excluded from deploy — edit it directly on the box if needed.

## Manual sync (before first GitHub deploy)

If live is ahead of git (it is — rsync'd historically), seed dev from live once:

```bash
ssh root@68.183.153.53 "rsync -av --no-perms --no-times /var/www/lukehurd.com/public_html/ /var/www/dev.lukehurd.com/public_html/ && chown -R www-data:www-data /var/www/dev.lukehurd.com/public_html"
```

After that, all movement is `git push` → Actions.

## Secrets

`DEPLOY_SSH_KEY` / `DEPLOY_HOST` live in GitHub Actions secrets (Settings → Secrets and variables → Actions). Same host/key as TMS on SINGULARITY.
