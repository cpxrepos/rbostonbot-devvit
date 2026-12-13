# PRAW to Devvit mapping

The original `/home/cpxh/Documents/programming/rBostonBot/bostonbot.py` remains unchanged. This project is its Devvit Web replacement.

| Original behavior | Devvit implementation |
| --- | --- |
| PRAW password/OAuth login | Platform-managed Reddit access through `permissions.reddit` |
| `while True` plus five-minute sleep | Two per-installation cron tasks in `devvit.json` |
| `.env` API keys | Encrypted global Devvit settings |
| `requests.get` | Server-side `fetch` with explicit HTTP domain allowlisting |
| Search the first ten hot posts | `reddit.getHotPosts()` in the installed subreddit |
| Edit a weekly post owned by `u/rBostonBot` | Edit when the author matches `context.appSlug` |
| Otherwise create/edit a marker comment | Reuse only the marker comment owned by the app account |
| PRAW modqueue plus modlog inspection | Devvit modqueue and moderation log APIs, plus the native Crowd Control flag |
| File logging | Devvit platform logs (`console.log`, `console.warn`, and `console.error`) |

## Intentional changes

- The timestamp now correctly reports `EST` or `EDT`; the Python bot always printed `EST`.
- The next-hour weather is selected from two days of hourly forecast data instead of applying a fixed three-hour offset.
- A status comment must contain the marker **and** be owned by the app. This avoids trying to edit another user's matching comment and avoids repeated forbidden errors.
- External calls time out after eight seconds so a scheduled handler stays within Devvit's execution limit. A provider failure is logged and represented by a short fallback message while the other provider's data is still published; the next cron run retries it.
- Crowd Control cleanup is separately configurable and scheduled so a weather-provider timeout cannot prevent moderation cleanup.

## Known rollout dependency

During playtest, the app uses its temporary app account. It cannot edit posts or comments made by the legacy `u/rBostonBot`; it will use one app-owned fallback comment instead. After Reddit transfers the existing Data API app username to the Devvit account, `context.appSlug` will match `rBostonBot` and the app will edit bot-authored weekly posts directly.
