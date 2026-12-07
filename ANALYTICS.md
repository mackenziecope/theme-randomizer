# Style Rift analytics setup

Style Rift uses the Google Analytics 4 (GA4) Google tag directly. Google Tag Manager is not required.

## 1. Add the GA4 Measurement ID

1. In Google Analytics, open the GA4 property for Style Rift.
2. Open **Admin → Data streams** and select the web stream for `stylerift.com`.
3. Copy its Measurement ID. It starts with `G-`.
4. In `analytics.js`, replace the empty `GA_MEASUREMENT_ID` value with that ID.
5. Because `analytics.js` is part of the service-worker app-shell cache, increment `CACHE_NAME` in `sw.js` when changing the measurement ID (for example, from `theme-randomizer-cache-v3` to `theme-randomizer-cache-v4`).
6. Merge and publish the change through the normal `dev` → `main` release flow.

The ID is public site configuration, not a secret. Do not add service-account keys, API secrets, or other credentials to the repository.

Analytics is intentionally disabled while the ID is blank or invalid. It also does not load on localhost or PR-preview URLs, so preview/test activity will not pollute the production property.

## 2. Events collected

| Event | When it is sent | Useful parameters |
| --- | --- | --- |
| `page_view` | A production page opens | `page_title`, `page_location`, `app_mode` |
| `app_open` | The app initializes | `app_mode` (`browser` or `pwa`) |
| `theme_roll` | A theme roll completes successfully | `theme_term`, `second_theme`, `theme_category`, `second_category`, `roll_type`, enabled filters, `shirt_rarity` |
| `button_click` | Roll, filter, double, install, or share controls are used | `button_name`, and `enabled` for toggles |
| `install_prompt_result` | The native install prompt returns a choice | `outcome` |
| `app_installed` | The browser reports a successful installation | `app_mode` |

The selected theme labels are included so you can identify the most frequently rolled terms. The helper limits text parameter length and sends only simple scalar values. It does not send account identifiers or form submissions. Keep personal information out of theme terms.

## 3. Register custom dimensions

GA4 collects the events automatically, but parameters such as theme names are easier to report after registering them as event-scoped custom dimensions.

In **Admin → Data display → Custom definitions**, add event-scoped dimensions for the parameters you want to report on. Start with:

- `theme_term`
- `second_theme`
- `theme_category`
- `roll_type`
- `app_mode`
- `button_name`
- `shirt_rarity`

You can add `filter_fortnite`, `filter_smash`, `filter_silly`, `double_fallback`, and `enabled` later if you want to break down those interactions.

Custom definitions apply to reporting after they are created; they do not retroactively populate older event history. Use **Explore** to build a table with `theme_term` as the row dimension and event count as the metric for a top-themes report.

## 4. Privacy and scope

The app does not add user IDs, names, email addresses, or free-text feedback to analytics events. The selected theme labels come from the curated theme feed, so keep personal information out of that data. GA4 itself may process browser and device information as part of its standard operation; review the property's data settings and publish an appropriate privacy notice for the site before enabling tracking.

The code disables Google Signals and ad-personalization signals. No analytics network request occurs until a valid Measurement ID is configured, and no event is sent from PR previews or local development.
