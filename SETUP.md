# Setup & Customization

This repository generates a **Neo-Brutalist GitHub Profile README** with self-hosted Light/Dark SVGs (no external badge/stats services that rate-limit or go down).

## Quick Customize

1. Edit `profile.config.json` with your:
   - `username`, `displayName`, `handle`, `tagline`, `bio`
   - `socials` links (`github`, `portfolio`, `twitter`, `email`)
   - `about`, `currently`, `stack`, `projects`, `footer`
2. Regenerate all Light/Dark SVGs, `README.md`, and `preview.html`:
   ```bash
   npm run generate
   ```
3. Or fetch live public repo count, stars, followers, and language percentages from GitHub API:
   ```bash
   npm run sync
   ```
4. Open `preview.html` in a browser to inspect both **Light Mode** and **Dark Mode** before pushing.

## Deploy to Your GitHub Profile

1. Create a public GitHub repository named `<your-username>/<your-username>` (matching your exact GitHub handle).
2. Push the contents of this folder to the `main` branch.
3. `.github/workflows/update-profile.yml` automatically refreshes your stats daily (or via the **Actions** tab).
