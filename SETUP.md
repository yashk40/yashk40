# Setup & Live Cloudflare Analytics

This repository generates a **Manga 2D GitHub Profile README** with self-hosted Light/Dark animated SVGs, live GitHub stats, and live **Cloudflare GraphQL Edge + R2 Bucket Analytics** for `imghosting.in` (`imghosting` R2 bucket).

## Quick Commands

- Regenerate SVGs from `profile.config.json`:
  ```bash
  npm run generate
  ```
- Sync live GitHub + Cloudflare GraphQL analytics locally (with `CF_API_TOKEN` set):
  ```bash
  npm run sync
  ```
- Verify all SVG files, XML structure, and references:
  ```bash
  npm test
  ```

## Enable Live Cloudflare GraphQL Analytics in GitHub Actions

1. In your **Cloudflare Dashboard → My Profile → API Tokens → Create Token** (Read-only):
   - Zone permissions: `Zone → Read` and `Zone → Analytics → Read`
   - Account permissions: `Account → Account Analytics → Read`
2. In GitHub repo **`yashk40/yashk40` → Settings → Secrets and variables → Actions → New repository secret**:
   - Add `CF_API_TOKEN` (the Zone ID `dc2973b6015678d7350e91042b048dee` and bucket `imghosting` are already configured in `profile.config.json`, or override via `CF_ZONE_ID`).
3. Enable **Settings → Actions → General → Workflow permissions → Read and write permissions**.
4. Go to **Actions → Update Profile & Cloudflare Analytics → Run workflow** to refresh on demand (auto-runs every 6 hours).
