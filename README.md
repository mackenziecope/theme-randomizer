# Style Rift

A lightweight theme randomizer with optional theme filters, double-theme rolls, shirt drops, and installable PWA support.

**Live app:** https://stylerift.com

## Features

- Random theme rolls, with optional Fortnite, Smash Bros, and “With a twist!” filters.
- Double rolls that use different categories when possible.
- Random shirt drops and changing color palettes.
- Browser sharing and install support.
- Production-only usage analytics (GA4).

## Theme data

Themes are loaded from a Google Sheets-backed web feed configured in `index.html`. Each theme should include:

| Field | Purpose |
| --- | --- |
| `term` | Theme text shown in the app (required). |
| `category` | Helps select a different category for double rolls. |
| `keywords` | Optional filter tags: `fortnite`, `smash`, or `silly`. |

Themes without keywords are included in the default pool. Keep category names consistent.

The app shell can load offline, but **rolling themes requires an internet connection** because the live theme feed is not cached.

## Development

The project is a set of static files. There is no build step or package installation.

For a local preview, open the repository in its configured VS Code dev container/Codespace and start Live Server on port **5500**. You can also use the automatically published preview for each pull request:

`https://stylerift.com/pr-preview/pr-<number>/`

## Branches and publishing

- `dev` is where feature and documentation PRs are merged.
- When changes are ready to release, open a PR from `dev` into `main`.
- Merging to `main` triggers deployment to GitHub Pages (`gh-pages`).
- `gh-pages` is generated output. Do not edit it directly.

The deployment workflow uses the `PAGES_DEPLOY_TOKEN` repository secret. Keep tokens and other secrets out of source files.

## Before merging

Check the app in its PR preview, including theme loading, single/double rolls, filters, mobile layout, and install behavior. Confirm the PR preview workflow succeeds.

There is currently no automated test suite or build pipeline.
