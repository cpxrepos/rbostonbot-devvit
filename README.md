# rBostonBot Devvit migration

This is a Devvit Web port of the PRAW bot in `bostonbot.py`. It updates the stickied Weekly Discussion Thread in the subreddit where the app is installed and cleans up comments removed by Reddit Crowd Control.

## Before the first playtest

1. Create a Devvit app at <https://developers.reddit.com/new> using the **Mod Tool Full** template. A temporary name is fine while Reddit processes the `u/rBostonBot` account migration.
2. Replace `rbostonbot-devvit` in `devvit.json` and `package.json` with the exact name assigned to your app.
3. Install Node.js 24 or newer, then run `npm install` and `npm run check`.
4. Run `npm run login`, followed by `npm run dev`. The default playtest destination is configured as `r/christalksfootball`; the logged-in account must moderate it and it must meet Reddit's playtest eligibility rules.
5. After the first installation exists, configure the secrets without putting them in files or source control:

   ```text
   npx devvit settings set weatherApiKey
   npx devvit settings set mbtaApiKey
   ```

   The MBTA key may be left empty if the MBTA API accepts an unauthenticated request. The WeatherAPI key is required.

6. In the app's subreddit settings, verify the weekly title text, minimum MBTA severity, and Crowd Control cleanup toggle.

## Commands

```text
npm run check     # Type-check and run unit tests
npm run build     # Build the CommonJS Devvit server bundle
npm run dev       # Install/playtest in a development subreddit
npm run deploy    # Check and upload an unlisted version
npm run launch    # Upload and submit for publication
```

## Behavior

- During development, `npm run dev` installs and runs the app in `r/christalksfootball` by default. Passing a subreddit to `devvit playtest` or setting `DEVVIT_SUBREDDIT` overrides this value.
- Every five minutes, fetch WeatherAPI and MBTA alerts and compose the discussion preface followed by the status update.
- Find a stickied hot post whose title contains the configured weekly-thread text.
- If that post is authored by the current Devvit app account, replace its body.
- Otherwise edit the app's existing marker comment or create one if needed.
- Separately inspect up to 25 modqueue comments and mark Crowd Control removals as spam.

## Fetch Domains

This project is a migration of the existing `u/rBostonBot` Reddit Data API bot to
Devvit. The scheduled status update needs current weather and transit information;
Devvit and the Reddit API do not provide either dataset.

- `api.weatherapi.com` - Public, documented weather-data API. The server makes one
  read-only `GET /v1/forecast.json` request every five minutes for the fixed Boston
  coordinates. It requests current conditions, hourly forecast data, and air-quality
  data for the weekly status update. The request contains the WeatherAPI key stored
  as a Devvit secret and fixed query parameters only. It does not contain Reddit
  usernames, post or comment content, subreddit activity, or other Reddit user data.
  Documentation: <https://www.weatherapi.com/docs/>
- `api-v3.mbta.com` - The Massachusetts Bay Transportation Authority's public,
  documented V3 service API. The server makes one read-only `GET /alerts` request
  every five minutes, filtered to Boston subway and light-rail routes, so the weekly
  status update can display current service disruptions. The request contains the
  MBTA API key stored as a Devvit secret and route filters only. It does not contain
  Reddit usernames, post or comment content, subreddit activity, or other Reddit
  user data. Documentation: <https://api-v3.mbta.com/docs/swagger/index.html>

Both domains are exact API hostnames, not personal infrastructure. The app performs
these calls only from its Devvit server scheduler over HTTPS, does not expose a
client-side proxy, and does not send Reddit data to either provider. Both domains
return only data that is displayed in the app's r/Boston weekly status update.

See `MIGRATION.md` for the PRAW-to-Devvit design mapping and rollout caveat.

## Policies

- [Privacy Policy](PRIVACY.md)
- [Terms and Conditions](TERMS.md)
