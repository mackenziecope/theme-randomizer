# Style Rift

Style Rift is a lightweight, single-page theme randomizer. It picks a theme from a Google Sheets-backed data feed, lets you add optional theme groups, and gives each roll a little visual flair.

**Live app:** [https://stylerift.com](https://stylerift.com)

## What it does

- **Roll a theme:** choose a random theme from the configured data feed.
- **Mix it up:** optionally include themes tagged for Fortnite, Smash Bros, or “With a twist!”
- **Make it a double:** show two themes from different categories when a distinct category is available.
- **Change the look:** each roll also changes the page's color palette.
- **Collect shirt drops:** a weighted shirt drop accompanies each successful roll. The same shirt cannot appear on two consecutive rolls.
- **Install or share:** supported browsers can install the app as a PWA, and the share control uses the native share sheet when available.

## How the app is built

Style Rift is intentionally small and does not require a build step, package manager, or frontend framework.

| File | Purpose |
| --- | --- |
| `index.html` | The app UI, styles, theme-loading logic, randomizer, install and share behavior |
| `manifest.json` | PWA name, start URL, display mode, colors, and icons |
| `sw.js` | Service worker for caching the app shell and supporting offline loading |
| `shirt1.png`–`shirt7.gif` | Shirt-drop artwork |
| `CNAME` | Custom GitHub Pages domain |
| `.github/workflows/pr-preview.yml` | Publishes temporary previews for pull requests |
| `.github/workflows/deploy-pages.yml` | Publishes the production site from `main` |
| `devcontainer/devcontainer.json` | Optional VS Code / Codespaces development environment |

## Theme data source

The app requests its themes from a Google Apps Script web app. The endpoint is configured near the top of the script in `index.html` as `APPS_SCRIPT_URL`.

The endpoint should return a JSON array of theme objects. The app uses these fields:

| Field | Expected value | How it is used |
| --- | --- | --- |
| `term` | Non-empty string | The theme text shown to the user. Required. |
| `category` | String | Used to choose a second, different category for double rolls. |
| `keywords` | String, optional | Controls which optional theme groups can include the theme. |

Themes with an empty or missing `keywords` value are part of the default pool. When an optional filter is enabled, themes whose `keywords` string contains that filter key are added to the pool. The current keys are `fortnite`, `smash`, and `silly`.

For example:

```json
[
  {
    "term": "A cozy cabin in the woods",
    "category": "Setting",
    "keywords": ""
  },
  {
    "term": "A superhero training montage",
    "category": "Scenario",
    "keywords": "fortnite"
  },
  {
    "term": "A ridiculous cooking competition",
    "category": "Scenario",
    "keywords": "silly"
  }
]
```

Keep category names consistent. A double roll chooses its second theme from a different category than the first; if no different category is available in the current pool, the app explains that a distinct match could not be found.

The theme feed is fetched live and is deliberately not stored by the service worker. **The cached app shell can load offline, but rolling themes requires an internet connection to reach the data feed.**

## Progressive Web App behavior

The manifest configures Style Rift to open in standalone display mode when installed. The service worker caches the app entry point, manifest, and shirt artwork. It uses network-first navigation with a cached homepage fallback and cleans up older Style Rift caches when a new worker activates.

A waiting service worker does not forcibly replace an active session. A new version can take over after existing sessions have closed and the browser activates the waiting worker.

The install control is hidden when the app is already running in installed/standalone mode. In a regular browser, it opens the native install prompt when the browser provides one, or platform-specific installation guidance otherwise.

## Development

There is no compile or build step. The site consists of static files.

### Previewing changes

The repository includes a development container configuration with Node.js 22 and the VS Code Live Server extension. Open the repository in a compatible VS Code dev container or Codespace, open `index.html`, and start Live Server. The configured preview port is **5500**.

You can also preview a branch through the automatically published pull request preview. The preview URL follows this pattern:

```text
https://stylerift.com/pr-preview/pr-<number>/
```

Use the PR preview to check changes before merging them into `dev`. The production app is not changed by a PR preview.

### Branch and deployment flow

- **`main`** is the production source branch.
- **`dev`** is the integration branch for feature and documentation pull requests.
- Feature branches should normally open pull requests into **`dev`**.
- After the changes in `dev` are ready for release, open a separate pull request from **`dev`** into **`main`**.
- A push to **`main`** runs the production workflow, which publishes the site to **`gh-pages`**.
- **`gh-pages`** is generated deployment output. Do not edit it directly. The production workflow preserves the `pr-preview/` directory used for temporary previews.

The production workflow uses the repository secret `PAGES_DEPLOY_TOKEN` to publish to `gh-pages`. Do not place tokens or other secrets in source files.

## Checks before a release

There is currently no package-based test suite or build pipeline. Before merging a change, check:

1. The app loads and the theme feed returns usable data.
2. Single and double rolls work with each filter on and off.
3. The install control behaves correctly in a browser and is hidden in installed PWA mode.
4. The layout remains usable on a narrow mobile viewport.
5. The PR preview workflow succeeds.

After merging into `dev`, verify the release in a PR preview before opening the production PR to `main`.
