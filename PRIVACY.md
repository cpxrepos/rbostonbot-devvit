# rBostonBot Privacy Policy

Effective date: December 12, 2026

## Overview

rBostonBot is a Reddit moderation app for r/Boston. It updates the community's weekly discussion thread with Boston weather and MBTA service information and helps moderators handle comments removed by Reddit Crowd Control.

The app runs on Reddit's Developer Platform (Devvit). It does not maintain its own user database and does not sell personal information.

## Information the app processes

To provide its features, the app temporarily processes information made available through Reddit's platform APIs for communities where it is installed, including:

- Post titles, post bodies, authors, identifiers, and highlighted or stickied status, so the app can locate and update the weekly discussion thread.
- Comment bodies, authors, and identifiers, so the app can locate its existing status comment instead of creating duplicates.
- Modqueue and moderation-log information, including Crowd Control status and removal metadata, so qualifying comments can be marked as spam according to the community's moderation workflow.
- Installation and app settings configured by the app developer or subreddit moderators.

This processing is limited to the app's installed community and is performed to provide the requested moderation functions.

## External services

The app requests public Boston information from:

- WeatherAPI (`api.weatherapi.com`) for weather and air-quality data.
- The Massachusetts Bay Transportation Authority API (`api-v3.mbta.com`) for transit service alerts.

These requests contain the relevant API key, a fixed Boston location or MBTA route filters, and standard technical request information. The app does not send Reddit usernames, post or comment content, subreddit activity, or other Reddit user data to either service.

## Storage and logs

- The app does not use an independent database or Devvit Redis storage.
- WeatherAPI and MBTA credentials are stored as encrypted global secrets through Reddit's Devvit settings system.
- Reddit stores app and installation settings required to operate the app.
- The app produces operational logs for successful actions, counts, identifiers, and errors. It is designed not to log API keys, post or comment bodies, or Reddit usernames. Reddit controls the hosting and retention of Devvit platform logs.

Reddit may independently collect and process information under its own terms and privacy policy. WeatherAPI and the MBTA may process requests under their respective policies.

## Sharing and sale of information

The app does not sell personal information. It does not share Reddit user data with WeatherAPI or the MBTA. Reddit processes information as the app's hosting and API platform.

## User choices

Posts, comments, accounts, and moderation records remain subject to Reddit's controls. Users may use Reddit's tools to manage their content and account. Because the app does not maintain a separate user database, it generally has no independent user profile to access, correct, or delete.

## Changes to this policy

This policy may be updated when the app's behavior or legal obligations change. Material updates will be published at this URL with a revised effective date.

## Contact

For privacy questions about rBostonBot, [message the r/Boston moderators](https://www.reddit.com/message/compose?to=%2Fr%2FBoston).
